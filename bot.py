import os
import asyncio
import discord
from discord.ext import commands
from discord import app_commands
import yt_dlp
import imageio_ffmpeg

# الرومات بالترتيب
CHANNELS = [
    1578557603125137419,
    1578557497512304780,
    1578557366046031903,
    1578557270860505348,
    1578557413718757407
]

TOKEN = os.getenv("DISCORD_TOKEN")
OTHER_TOKENS = [
    os.getenv("BOT_TOKEN_2"),
    os.getenv("BOT_TOKEN_3"),
    os.getenv("BOT_TOKEN_4"),
    os.getenv("BOT_TOKEN_5")
]

intents = discord.Intents.default()
intents.voice_states = True
intents.message_content = True

bot = commands.Bot(command_prefix="!", intents=intents)

ydl_opts = {
    "format": "bestaudio/best",
    "quiet": True,
    "noplaylist": True,
    "default_search": "scsearch1",
    "extractor_args": {
        "youtube": {
            "player_client": ["web_safari"]
        }
    }
}

FFMPEG_PATH = imageio_ffmpeg.get_ffmpeg_exe()

ffmpeg_opts = {
    "before_options": "-reconnect 1 -reconnect_streamed 1 -reconnect_delay_max 5",
    "options": "-vn",
    "executable": FFMPEG_PATH
}


@bot.event
async def on_ready():
    await bot.tree.sync()
    print(f"Music bot online: {bot.user}")


@bot.tree.command(name="play", description="Play a song from YouTube")
@app_commands.describe(song="Song name")
async def play(interaction: discord.Interaction, song: str):
    await interaction.response.defer()

    if not interaction.user.voice:
        await interaction.followup.send("ادخل روم صوتي أول!")
        return

    channel = interaction.user.voice.channel
    voice = interaction.guild.voice_client

    if voice is None:
        voice = await channel.connect()
    elif voice.channel != channel:
        await voice.move_to(channel)

    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = await asyncio.to_thread(
                ydl.extract_info, song, download=False
            )
            if "entries" in info:
                info = info["entries"][0]

        source = discord.FFmpegPCMAudio(info["url"], **ffmpeg_opts)

        if voice.is_playing():
            voice.stop()

        def after_play(error):
            if error:
                print(f"VOICE ERROR: {error}")

        voice.play(source, after=after_play)
        await interaction.followup.send(
            f"🎵 الآن يشغل: **{info['title']}**"
        )

    except Exception as e:
        await interaction.followup.send(f"صار خطأ: {e}")


@bot.tree.command(name="pause", description="Pause music")
async def pause(interaction: discord.Interaction):
    voice = interaction.guild.voice_client
    if voice and voice.is_playing():
        voice.pause()
        await interaction.response.send_message("⏸️ تم الإيقاف المؤقت")
    else:
        await interaction.response.send_message("ما فيه أغنية شغالة")


@bot.tree.command(name="resume", description="Resume music")
async def resume(interaction: discord.Interaction):
    voice = interaction.guild.voice_client
    if voice and voice.is_paused():
        voice.resume()
        await interaction.response.send_message("▶️ رجع التشغيل")
    else:
        await interaction.response.send_message("ما فيه أغنية متوقفة")


@bot.tree.command(name="skip", description="Skip music")
async def skip(interaction: discord.Interaction):
    voice = interaction.guild.voice_client
    if voice and voice.is_playing():
        voice.stop()
        await interaction.response.send_message("⏭️ تم التخطي")
    else:
        await interaction.response.send_message("ما فيه أغنية شغالة")


@bot.tree.command(name="leave", description="Leave voice")
async def leave(interaction: discord.Interaction):
    voice = interaction.guild.voice_client
    if voice:
        await voice.disconnect()
        await interaction.response.send_message("👋 طلعت من الفويس")
    else:
        await interaction.response.send_message("أنا مو داخل فويس")


@bot.tree.command(name="join", description="Join your voice channel")
async def join(interaction: discord.Interaction):
    if not interaction.user.voice:
        await interaction.response.send_message("ادخل روم صوتي أولاً!")
        return

    channel = interaction.user.voice.channel
    voice = interaction.guild.voice_client

    if voice:
        await voice.move_to(channel)
    else:
        await channel.connect()

    await interaction.response.send_message("تم دخول الروم الصوتي 🎧")


def make_silent_bot(token, channel_id, number):
    client = discord.Client(intents=discord.Intents.default())
    client.intents.voice_states = True
    join_task = None

    async def keep_joined():
        await client.wait_until_ready()

        while not client.is_closed():
            try:
                channel = client.get_channel(channel_id)

                if channel is None:
                    channel = await client.fetch_channel(channel_id)

                if not isinstance(channel, discord.VoiceChannel):
                    raise RuntimeError("Channel is not a voice channel")

                voice = channel.guild.voice_client

                if voice is None:
                    await channel.connect(
                        reconnect=True,
                        self_deaf=True,
                        self_mute=True
                    )
                    print(f"Silent bot {number} joined room")

                elif voice.channel.id != channel_id:
                    await voice.move_to(channel)

            except Exception as error:
                print(f"Silent bot {number} error: {error}")

            await asyncio.sleep(30)

    @client.event
    async def on_ready():
        nonlocal join_task
        print(f"Silent bot {number} online: {client.user}")

        if join_task is None or join_task.done():
            join_task = asyncio.create_task(keep_joined())

    return client


async def main():
    tokens = [TOKEN] + OTHER_TOKENS

    missing = [
        f"BOT_TOKEN_{i + 1}"
        for i, value in enumerate(tokens)
        if not value
    ]

    if missing:
        raise RuntimeError(
            "Missing environment variables: " + ", ".join(missing)
        )

    silent_bots = [
        make_silent_bot(OTHER_TOKENS[i], CHANNELS[i + 1], i + 2)
        for i in range(4)
    ]

    await asyncio.gather(
        bot.start(TOKEN),
        *[
            silent_bots[i].start(OTHER_TOKENS[i])
            for i in range(4)
        ]
    )


if __name__ == "__main__":
    asyncio.run(main())
