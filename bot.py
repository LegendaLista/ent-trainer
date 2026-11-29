"""Бот ЕНТ-тренажёра: приветствует ученика и открывает Mini App по кнопке.

Запуск:
  1. pip install -r requirements.txt
  2. Скопируйте .env.example в .env и впишите BOT_TOKEN (от @BotFather) и WEBAPP_URL (https-адрес тренажёра).
  3. python bot.py
"""
import asyncio
import logging
import os
from pathlib import Path

from aiogram import Bot, Dispatcher
from aiogram.filters import Command, CommandStart
from aiogram.types import (
    InlineKeyboardButton,
    InlineKeyboardMarkup,
    MenuButtonWebApp,
    Message,
    WebAppInfo,
)


def load_env(path: Path) -> None:
    """Читает простой .env (КЛЮЧ=значение) без сторонних библиотек."""
    if not path.exists():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


load_env(Path(__file__).with_name(".env"))
BOT_TOKEN = os.getenv("BOT_TOKEN", "")
WEBAPP_URL = os.getenv("WEBAPP_URL", "")

TEXTS = {
    "kz": {
        "hello": "Сәлем, {name}! Бұл — ҰБТ жаттықтырушысы.\n\n"
                 "Міндетті пәндер бойынша тапсырмалар: Қазақстан тарихы, оқу сауаттылығы, математикалық сауаттылық. "
                 "Әр қатеге талдау беріледі, әлсіз тақырыптар жиірек шығады.\n\nБастау үшін төмендегі түймені басыңыз.",
        "button": "Жаттығуды бастау",
        "help": "Тренажерді ашу үшін /start басыңыз немесе төмендегі мәзір түймесін қолданыңыз.",
    },
    "ru": {
        "hello": "Привет, {name}! Это тренажёр ЕНТ.\n\n"
                 "Задания по обязательным предметам: история Казахстана, грамотность чтения, математическая грамотность. "
                 "К каждой ошибке есть разбор, слабые темы выпадают чаще.\n\nНажмите кнопку ниже, чтобы начать.",
        "button": "Начать тренировку",
        "help": "Чтобы открыть тренажёр, нажмите /start или кнопку меню внизу.",
    },
}


def lang_of(message: Message) -> str:
    code = (message.from_user.language_code or "") if message.from_user else ""
    return "kz" if code.startswith("kk") else "ru"


def open_keyboard(lang: str) -> InlineKeyboardMarkup:
    return InlineKeyboardMarkup(inline_keyboard=[[
        InlineKeyboardButton(text=TEXTS[lang]["button"], web_app=WebAppInfo(url=WEBAPP_URL))
    ]])


dp = Dispatcher()


@dp.message(CommandStart())
async def on_start(message: Message) -> None:
    lang = lang_of(message)
    name = message.from_user.first_name if message.from_user else ""
    await message.answer(TEXTS[lang]["hello"].format(name=name), reply_markup=open_keyboard(lang))


@dp.message(Command("help"))
async def on_help(message: Message) -> None:
    lang = lang_of(message)
    await message.answer(TEXTS[lang]["help"], reply_markup=open_keyboard(lang))


async def main() -> None:
    if not BOT_TOKEN or not WEBAPP_URL:
        raise SystemExit("Заполните BOT_TOKEN и WEBAPP_URL в файле .env (пример — .env.example).")
    if not WEBAPP_URL.startswith("https://"):
        raise SystemExit("WEBAPP_URL должен начинаться с https:// — Telegram открывает Mini App только по HTTPS.")
    logging.basicConfig(level=logging.INFO)
    bot = Bot(BOT_TOKEN)
    # Кнопка меню слева от поля ввода сразу открывает тренажёр
    await bot.set_chat_menu_button(menu_button=MenuButtonWebApp(text="ҰБТ / ЕНТ", web_app=WebAppInfo(url=WEBAPP_URL)))
    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())
