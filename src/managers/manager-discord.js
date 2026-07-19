import { ChatInputCommandInteraction, Client, MessagePayload } from "discord.js";
import { getAttackEmbed } from "../parsers/parser-attack.js";

export const discord = new Client({ intents: [] });

// Hard ceiling on a single command's work. If the browser wedges (fails to
// launch, hangs on newPage, stalls below Playwright's own timeouts) the work
// promise could otherwise never settle, leaving the deferred reply stuck on
// "thinking…" until the interaction token expires. This guarantees we always
// reach an editReply.
const OPERATION_TIMEOUT_MS = Number(process.env.OPERATION_TIMEOUT_MS || 60000);

/**
 * @template T
 * @param {Promise<T>} promise
 * @param {number} ms
 * @returns {Promise<T>}
 */
function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(
      () => reject(new Error("Timed out while loading the attack.", { cause: "system" })),
      ms
    );
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

discord.once("clientReady", () => {
  console.log(`Logged in as ${discord.user.tag}`);
});

discord.on("interactionCreate", async (interaction) => {
  if (!interaction.isCommand()) return;

  // Acknowledge within Discord's 3s window BEFORE doing any slow work.
  // Scraping launches/drives a browser, which can starve the event loop and
  // blow past the deadline (DiscordAPIError[10062] "Unknown interaction").
  // Deferring first thing guarantees the ACK goes out while the loop is free;
  // we then edit the deferred reply once the work completes.
  try {
    await interaction.deferReply();
  } catch (error) {
    console.error("Failed to defer interaction:", error);
    return;
  }

  try {
    if (interaction.commandName === "af") {
      const response = await withTimeout(handleAfCommand(interaction), OPERATION_TIMEOUT_MS);
      if (response) {
        await interaction.editReply(response);
      }
    }
  } catch (error) {
    console.error("Error handling interaction:", error);

    // Always surface a reply — a silent failure reads to users as the bot
    // being down. User errors show the reason; system errors (e.g. Cloudflare)
    // get a generic, retryable message.
    const content =
      error.cause === "user"
        ? `There was an error while processing your request: ${error.message}`
        : "ArtFight could not be reached right now (it may be under bot protection). Please try again in a moment.";

    try {
      await interaction.editReply({ content });
    } catch (replyError) {
      console.error("Failed to send error reply:", replyError);
    }
  }
});

/**
 * @param {ChatInputCommandInteraction} interaction
 * @returns {Promise<MessagePayload | import("discord.js").InteractionReplyOptions>}
 */
async function handleAfCommand(interaction) {
  const url = interaction.options.getString("url");
  if (!url) {
    throw new Error("URL is required.", { cause: "user" });
  }

  const embed = await getAttackEmbed(url);
  return { embeds: [embed] };
}
