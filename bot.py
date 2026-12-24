import os
import discord
from discord.ext import commands
from discord import app_commands
import yt_dlp
import asyncio

TOKEN = os.getenv("DISCORD_TOKEN")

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

import imageio_ffmpeg

FFMPEG_PATH = imageio_ffmpeg.get_ffmpeg_exe()

ffmpeg_opts = {
    "before_options": "-reconnect 1 -reconnect_streamed 1 -reconnect_delay_max 5",
    "options": "-vn",
    "executable": FFMPEG_PATH
}

    
    


@bot.event
async def on_ready():
    await bot.tree.sync()
    print(f"Online: {bot.user}")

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
            info = await asyncio.to_thread(ydl.extract_info, song, download=False)
            if "entries" in info:
                info = info["entries"][0]

        source = discord.FFmpegPCMAudio(info["url"], **ffmpeg_opts)

        if voice.is_playing():
            voice.stop()

        def after_play(error):
            if error:
                print(f"VOICE ERROR: {error}")

        voice.play(source, after=after_play)

        await interaction.followup.send(f"🎵 الآن يشغل: **{info['title']}**")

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


if __name__ == "__main__" and TOKEN:
    bot.run(TOKEN)
else:
    print("DISCORD_TOKEN is missing")
