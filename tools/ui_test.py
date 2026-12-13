# -*- coding: utf-8 -*-
"""Дымовой тест интерфейса: открывает каждую вкладку и ловит ошибки JavaScript.

Нужно один раз:  pip install playwright && playwright install chromium
Запуск из корня репозитория:  python tools/ui_test.py
"""
import asyncio
import os
import sys

from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = 'file:///' + os.path.join(ROOT, 'doomsday-guide', 'index.html').replace('\\', '/')


async def main():
    problems = []
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        for name, vp in (('компьютер', {'width': 1360, 'height': 860}), ('телефон', {'width': 390, 'height': 800})):
            page = await browser.new_page(viewport=vp)
            page.on('pageerror', lambda e, n=name: problems.append('[%s] ошибка JS: %s' % (n, e)))
            # Сетевые ошибки внешних адресов (GitHub, ещё не залитые файлы) — не поломка приложения; свои файлы проверяем отдельно
            page.on('console', lambda m, n=name: m.type == 'error' and 'Failed to load resource' not in m.text and problems.append('[%s] консоль: %s' % (n, m.text)))
            page.on('requestfailed', lambda r, n=name: r.url.startswith('file:') and problems.append('[%s] не загрузился файл: %s' % (n, r.url)))
            await page.goto(URL)
            await page.wait_for_timeout(500)
            tabs = await page.eval_on_selector_all('#sidenav button[data-t]', 'els => els.map(e => e.dataset.t)')
            for t in tabs:
                await page.evaluate('t => goTab(t)', t)
                await page.wait_for_timeout(120)
                visible = await page.evaluate('t => { const e = document.getElementById("tab-" + t); return !!e && e.classList.contains("on"); }', t)
                if not visible:
                    problems.append('[%s] вкладка «%s» не открывается' % (name, t))
                overflow = await page.evaluate('document.documentElement.scrollWidth > document.documentElement.clientWidth + 2')
                if overflow:
                    problems.append('[%s] вкладка «%s»: горизонтальная прокрутка' % (name, t))
            # карточка героя и ссылка на неё
            await page.evaluate('goTab("heroes")')
            await page.click('.hclick')
            await page.wait_for_timeout(150)
            h = await page.evaluate('location.hash')
            if not h.startswith('#hero-'):
                problems.append('[%s] карточка героя не пишет ссылку в адрес (hash=%s)' % (name, h))
            await page.close()
        await browser.close()
    for pr in problems:
        print('✖', pr)
    print('Проблем: %d' % len(problems))
    sys.exit(1 if problems else 0)


asyncio.run(main())
