# Билим · Wortweg · Тихая долина

Three independent browser projects for exam practice, German study and 3D parkour. Each folder contains its own source and setup instructions. The two study apps work with a local server. The game runs from a single HTML file.

| Проект | Что попробовать | Запуск из корня |
| --- | --- | --- |
| [Билим](./bilim/) | Пройти пробный ОРТ на русском или кыргызском, поставить цель по баллам и разобрать ошибки | `cd bilim && npm ci && npm run dev` |
| [Wortweg](./wortweg/) | Прослушать немецкую фразу, собрать её из слов и найти перевод в словаре | `python3 wortweg/run.py` |
| [Тихая долина 4.0](./dolina/) | Выбрать маршрут, пройти до первого флага и сменить трассу | Открыть [Dolina-4.0.html](./dolina/Dolina-4.0.html) в браузере после скачивания |

## Первый запуск

Скачайте репозиторий через **Code → Download ZIP** и распакуйте архив. Выберите один проект. Для «Билим» нужен Node.js 24 с npm, для Wortweg достаточно Python 3.9 или новее. Для игры нужен браузер с WebGL.

## Как помочь

В сообщении об ошибке укажите проект, браузер, шаги и ожидаемый результат. Для неточного перевода добавьте исходную фразу и предложенный вариант. Для ошибки в задании укажите предмет, язык и объясните решение. Пожалуйста, уберите имена, адреса почты и данные учеников из примеров.

## Licensing

Original code is distributed under the [MIT License](./LICENSE). Third-party material retains its own terms. See [Three.js](./dolina/THREE-LICENSE.txt), [dictionary attribution and terms](./wortweg/dictionary-license.txt) and [speech provenance](./wortweg/voice-license.txt). The MIT grant for code does not relicense dictionary entries, recordings or artwork.
