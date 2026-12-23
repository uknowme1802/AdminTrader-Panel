/* Language layer: every visible English string goes through FP.t(). Missing Russian entries fall back to English. */
window.FP = window.FP || {};
(function () {
  const RU = {
    'Dashboard': 'Дашборд', 'Payment Methods': 'Платёжные методы', 'Banks': 'Банки', 'Accounts': 'Счета',
    'Transactions': 'Транзакции', 'Postbacks': 'Постбэки', 'Withdrawals': 'Выводы', 'Settlements': 'Расчёты',
    'Traders': 'Трейдеры', 'Trader invoices': 'Счета трейдеров', 'Administration': 'Администрирование',
    'Referrals': 'Рефералы', 'Buy rate': 'Курс покупки', 'Users': 'Пользователи', 'Clients': 'Клиенты',
    'Docs': 'Документация', 'API documentation': 'Документация API', 'Swagger': 'Swagger', 'Payment widget': 'Платёжный виджет',
    'Overview': 'Обзор', 'Today': 'Сегодня', 'Yesterday': 'Вчера', '7 days': '7 дней', '30 days': '30 дней',
    'All clients': 'Все клиенты', 'Auto refresh': 'Автообновление', 'Off': 'Выкл', 'Client': 'Клиент',
    'Pay-in overview': 'Обзор пополнений', 'Withdrawal overview': 'Обзор выводов', 'Settlement overview': 'Обзор расчётов',
    'Financial summary': 'Финансовая сводка', 'Trends & analytics': 'Тренды и аналитика', 'Status breakdown': 'Статусы',
    'Hourly activity': 'Активность по часам', 'Live transactions': 'Транзакции онлайн', 'Live flow': 'Живой поток',
    'Activated pay-ins': 'Активированные', 'Total pay-ins': 'Всего пополнений', 'Success rate': 'Успешность',
    'Amount (INR)': 'Сумма (INR)', 'Amount (USDT)': 'Сумма (USDT)', 'Commission': 'Комиссия', 'Avg commission %': 'Средняя комиссия %',
    'Client fee': 'Комиссия клиента', 'Net amount': 'Чистая сумма', 'Avg amount': 'Средняя сумма', 'Pending': 'В ожидании',
    'Non-activated': 'Не активированы', 'Fake': 'Фейк', 'Non-paid': 'Не оплачены',
    'Total withdrawals': 'Всего выводов', 'Successful': 'Успешные', 'In progress': 'В процессе', 'Failed': 'Неудачные',
    'Total amount': 'Общая сумма', 'Success amount': 'Успешная сумма', 'Total USDT': 'Всего USDT',
    'Pending settlements': 'Ожидают расчёта', 'Completed': 'Завершено', 'Requested amount': 'Запрошено', 'Settled amount': 'Рассчитано',
    'Platform commission': 'Комиссия платформы', 'Total client fees': 'Комиссии клиентов', 'Net payable': 'К выплате',
    'Avg tx size': 'Средний чек', 'USDT rate': 'Курс USDT', 'USDT buy rate': 'Курс покупки USDT', 'Active traders': 'Активные трейдеры',
    'Payin trend': 'Динамика пополнений', 'Volume (USDT)': 'Объём (USDT)', 'Total': 'Всего', 'Success': 'Успех',
    'Transaction status': 'Статус транзакций', 'Withdrawal status': 'Статус выводов', 'Pay-ins per hour': 'Пополнений по часам',
    'Success today': 'Успешные', 'Failed / non-paid': 'Ошибки / не оплачены',
    'Search': 'Поиск', 'Search or jump to…': 'Поиск или переход…', 'Columns': 'Колонки', 'Filters': 'Фильтры', 'Saved views': 'Сохранённые виды',
    'Copy CSV': 'Копировать CSV', 'All': 'Все', 'Period': 'Период', 'Any time': 'За всё время', 'No records to display': 'Нет записей',
    'Rows per page': 'Строк на странице', 'selected': 'выбрано', 'Clear': 'Сбросить', 'Copy IDs': 'Копировать ID',
    'Save current view': 'Сохранить текущий вид', 'No saved views yet': 'Пока нет сохранённых видов', 'of': 'из',
    'Add transaction': 'Добавить транзакцию', 'Add bank': 'Добавить банк', 'Add account': 'Добавить счёт', 'Add withdrawal': 'Добавить вывод',
    'Add settlement': 'Добавить расчёт', 'Add trader': 'Добавить трейдера', 'Add invoice': 'Добавить счёт', 'Add referral': 'Добавить реферала',
    'Add user': 'Добавить пользователя', 'Add client': 'Добавить клиента',
    'Status': 'Статус', 'Logo': 'Лого', 'Name': 'Название', 'Currencies': 'Валюты', 'Accounts (active)': 'Счета (активные)',
    'Authorization type': 'Тип авторизации', 'Min deposit': 'Мин. депозит', 'Max deposit': 'Макс. депозит',
    'Payment details': 'Реквизиты', 'Bank': 'Банк', 'Error': 'Ошибка', 'Parsing': 'Парсинг', 'Pool': 'Пул',
    'Current balance': 'Текущий баланс', 'Balance limit': 'Лимит баланса', 'Limit value': 'Значение лимита', 'Description': 'Описание',
    'Created': 'Создано', 'Trader': 'Трейдер', 'Transaction ID': 'ID транзакции', 'Wallet/Account': 'Кошелёк/счёт', 'Bank/PS': 'Банк/ПС',
    'Activated': 'Активировано', 'Amount': 'Сумма', 'USDT amount': 'Сумма USDT', 'Type': 'Тип', 'Client user': 'Пользователь клиента',
    'ID': 'ID', 'Sent': 'Отправлено', 'Transaction': 'Транзакция', 'Request': 'Запрос', 'Response': 'Ответ',
    'Withdrawal ID': 'ID вывода', 'Withdrawal method': 'Метод вывода', 'Postback ID': 'ID постбэка', 'Added': 'Добавлено',
    'Settlement ID': 'ID расчёта', 'USDT Amount': 'Сумма USDT', 'Wallet number': 'Номер кошелька',
    'Email': 'Email', 'Telegram': 'Telegram', 'Updated': 'Обновлено', 'Payin today': 'Пополнения сегодня', 'Payout today': 'Выплаты сегодня',
    'Commission today': 'Комиссия сегодня', 'Wallet': 'Кошелёк', 'Trader comment': 'Комментарий трейдера', 'Admin comment': 'Комментарий админа',
    'Referrer': 'Реферер', 'Referee': 'Реферал', 'Commission (%)': 'Комиссия (%)', 'Commission type': 'Тип комиссии', 'Commission enabled': 'Комиссия включена',
    'Username': 'Логин', 'Group': 'Группа', 'Client ID': 'ID клиента', 'Domain name': 'Домен', 'Pay-in fee (%)': 'Комиссия пополнения (%)', 'Payout fee (%)': 'Комиссия выплат (%)',
    'Create': 'Создать', 'Save': 'Сохранить', 'Cancel': 'Отмена', 'Next': 'Далее', 'Previous': 'Назад', 'Main': 'Основное', 'Additional': 'Дополнительно',
    'Required': 'Обязательное поле', 'Select…': 'Выбрать…', 'Enabled': 'Включено', 'Disabled': 'Выключено',
    'New': 'Новый', 'Add new tag': 'Добавить тег', 'Tags': 'Теги', 'Currency': 'Валюта', 'Created at': 'Создано',
    'Current rates': 'Текущие курсы', 'Market rate (Binance)': 'Рыночный курс (Binance)', 'Buy rate (admin set)': 'Курс покупки (админ)', 'Last updated': 'Обновлено',
    'Update buy rate': 'Обновить курс покупки', 'New buy rate (INR per USDT)': 'Новый курс (INR за USDT)', 'Spread to market': 'Спред к рынку',
    'Buy rate settings (USDT/INR)': 'Настройки курса покупки (USDT/INR)', 'Rate history, last 24 hours': 'История курса за 24 часа',
    'Sign out': 'Выйти', 'English': 'English', 'Русский': 'Русский', 'Theme': 'Тема', 'Live': 'Онлайн', 'Paused': 'Пауза',
    'Signed out (demo only)': 'Вы вышли (демо)', 'Language': 'Язык',
    'Active': 'Активен', 'Inactive': 'Неактивен', 'Success ': 'Успешно', 'Sent ': 'Отправлен',
    'Referrals add up commission for the referrer on every pay-in the referee brings.': 'Реферер получает комиссию с каждого пополнения реферала.',
    'No matches': 'Ничего не найдено', 'Jump to page': 'Перейти на страницу', 'Details': 'Детали',
    'Copied to clipboard': 'Скопировано', 'Could not copy': 'Не удалось скопировать',
    'Authentication': 'Аутентификация', 'Create a pay-in': 'Создание пополнения', 'Webhook payload': 'Тело вебхука', 'Try it': 'Попробовать',
    'Copy': 'Копировать', 'Embed snippet': 'Код для вставки', 'Live preview': 'Предпросмотр', 'Pay now': 'Оплатить',
    'Updated just now': 'Только что обновлено', 'Updated': 'Обновлено'
  };
  FP.lang = 'en';
  try { FP.lang = localStorage.getItem('fp-lang') || 'en'; } catch (e) {}
  FP.t = function (s) { return (FP.lang === 'ru' && RU[s]) || s; };
  FP.setLang = function (l) {
    FP.lang = l;
    try { localStorage.setItem('fp-lang', l); } catch (e) {}
    document.documentElement.lang = l;
  };
  document.documentElement.lang = FP.lang;
})();
