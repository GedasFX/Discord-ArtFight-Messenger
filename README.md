# ArtFight Attacks Messenger for Discord

Posts ArtFight attacks on Discord to share with your friends.

## Usage

Install the Discord app from [here](https://discord.com/oauth2/authorize?client_id=1257050187621470289). App works both for user and server installs.

https://github.com/user-attachments/assets/bfffa877-892e-49e8-af4e-c692a90c4347

### The following data is available on attacks:

- Title & Link to Attack;
- Polished Status (titled is surrounded with ✨);
- Attack Description (if exists);
- Attacker name (and URL);
- Defender name (and URL);
- Thumbnail;
- Image;
- Revenge Chain Status (if is a revenge);
  - Includes level, previous and next attack;
- Content Warnings (if any)
- Points & Friendly Fire Status
- Time of Submission

## Instalation (Self-Host)

The Discord app runs from a docker container:

```yaml
services:
  app:
    image: ghcr.io/gedasfx/discord-artfight-messenger:main
    environment:
      TOKEN: ${TOKEN}                  # Required. Discord bot token.
      CLIENT_ID: ${CLIENT_ID}          # Optional. Required only for using the command `node register-commands.js`
      BROWSER_INACTIVITY_TIMEOUT: 120  # Optional. Defaults to 120 (2 minutes).
    volumes:
      - ./data:/app/data               # Required. Needed for browser data persistence.
    # user: root                       # Optional. Might be required on some operating systems
    hostname: artfight-messenger       # Optional. Highly recommended as not having hostname set could corrupt browser data.
    restart: unless-stopped
```

### Registering Commands

You can register the Discord App commands by running the following, after the bot started running.
```
sudo docker compose exec app ./register
```

### Persisting session

ArtFight shows attacks only to a logged-in user, so the bot needs a saved login. On a machine with a display and Docker:

1. Clone the repository and run `scripts/login.sh`. It opens the bot's Chrome at ArtFight's login page.
2. Log in with "Remember me" ticked, and leave the window open. The script closes it, then checks that the saved login works.
3. Stop the bot, transfer the `data` directory to the server and start the bot again.

The login lasts up to a year. When ArtFight ends it sooner, the bot logs `blocked at https://artfight.net/login`: do these steps again.

## Disclaimer

**This project is for educational purposes only.**

This project really exists only because my friends do not want to sign up for AF, and current Discord embeds have basically no information. I wanted to engineer a better solution. There will be no support.
