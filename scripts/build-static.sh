#!/bin/sh
# Складывает в public/ только файлы сайта, чтобы исходники бэкенда не раздавались как статика.
set -e
rm -rf public
mkdir public
cp ./*.html ./*.css ./*.js ./*.svg public/
rm -f public/index-1.html   # старая русскоязычная версия главной, в меню её нет
for dir in img documents; do
  if [ -d "$dir" ]; then cp -r "$dir" public/; fi
done
