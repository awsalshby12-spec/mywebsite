#!/bin/bash
python bot.py &
exec gunicorn app:app
