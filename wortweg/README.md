# Wortweg 2 · Немецкий с нуля

German practice for Russian speakers. The 31 lessons span A1–C2 and combine listening, sentence building, vocabulary practice and review. The dictionary contains 30,334 entries.

## Запуск

Из папки `wortweg` выполните команду с Python 3.9 или новее. Дополнительные пакеты не нужны.

```sh
python3 run.py
```

В Windows можно использовать `py run.py`. Откройте [Wortweg](http://127.0.0.1:8000/). Чтобы остановить сервер, нажмите Ctrl+C. Если порт занят, запустите `python3 run.py --port 8080` и откройте соответствующий адрес.

Программа распакует словарь и 440 аудиозаписей из `course-data.zip`. При каждом запуске файлы данных восстанавливаются из архива. Прогресс хранится в браузере. Для слов без готовой записи используется доступный на устройстве синтез речи.

## Размещение на статическом сервере

Выполните `python3 run.py --extract-only`. Скопируйте на сервер `index.html`, `freedict-de-ru.json`, папку `voice-v2` и оба текстовых файла с условиями использования. Сохраните имена и расположение файлов. Словарь загружается через HTTP.

## Sources

- [FreeDict / WikDict German–Russian](https://download.freedict.org/generated/deu-rus/), edition 2026.12.07. The adapted JSON dictionary is distributed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). See [credits and terms](dictionary-license.txt).
- [Course audio](voice-license.txt) was generated with Piper using the Thorsten High German voice.
- The repository’s [MIT license](../LICENSE) applies to the original application code.
