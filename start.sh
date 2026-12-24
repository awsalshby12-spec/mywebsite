#!/bin/bash
python -u bot.py &
exec gunicorn app:app
