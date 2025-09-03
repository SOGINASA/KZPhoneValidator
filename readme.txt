# 🇰🇿 KZPhoneValidator

Универсальная JavaScript библиотека для валидации и форматирования казахстанских номеров телефонов с автоматическим определением оператора связи.

## 📋 Особенности

- ✅ **Автоматическое форматирование** номеров в реальном времени
- ✅ **Валидация** казахстанских мобильных номеров
- ✅ **Определение оператора** связи (Kcell, Beeline, Tele2, Altel)
- ✅ **Нормализация** различных форматов ввода
- ✅ **Удобный API** для интеграции с любым дизайном
- ✅ **Поддержка множественных полей** в одной форме
- ✅ **Статические методы** для разового использования
- ✅ **Легковесная** - менее 10KB

## 🚀 Быстрый старт

### 1. Подключение

```html
<script src="kz-phone-validator.js"></script>
```

### 2. HTML разметка

```html
<input type="tel" id="phone" placeholder="+7 (7XX) XXX-XX-XX">
<div id="message"></div>
```

### 3. Инициализация

```javascript
const validator = new KZPhoneValidator('#phone');

validator.setCallbacks({
    onValid: (result) => {
        document.getElementById('message').textContent = `✅ ${result.operator} • ${result.e164}`;
    },
    onInvalid: (error) => {
        document.getElementById('message').textContent = `❌ ${error.reason}`;
    }
});
```

## 📚 API Документация

### Конструктор

```javascript
new KZPhoneValidator(selector, options)
```

**Параметры:**
- `selector` - CSS селектор или DOM элемент input поля
- `options` - Объект настроек (опционально)

**Настройки по умолчанию:**
```javascript
{
    autoFormat: true,           // Автоформатирование при вводе
    realTimeValidation: true,   // Валидация в реальном времени  
    showOperatorInfo: true,     // Показывать информацию об операторе
    placeholder: "+7 (7XX) XXX-XX-XX"
}
```

### Методы экземпляра

#### setCallbacks(callbacks)
Устанавливает callback функции для обработки событий валидации.

```javascript
validator.setCallbacks({
    onValid: (result) => {
        // Вызывается при валидном номере
        // result: {valid, e164, pretty, operator, prefix, raw}
    },
    onInvalid: (error) => {
        // Вызывается при невалидном номере
        // error: {valid: false, reason: "описание ошибки"}
    },
    onChange: (formatted, result) => {
        // Вызывается при любом изменении
        // formatted: отформатированный номер
        // result: объект результата или null
    },
    onOperatorDetected: (operator, prefix) => {
        // Вызывается при определении оператора
        // operator: название оператора
        // prefix: префикс номера (701, 777, etc.)
    }
});
```

#### validate(phone)
Валидирует номер телефона без изменения поля ввода.

```javascript
const result = validator.validate('+7 701 123 45 67');
// Возвращает: {valid: true, e164: "+77011234567", ...}
```

#### format(phone)
Форматирует номер телефона без валидации.

```javascript
const formatted = validator.format('77011234567');
// Возвращает: "+7 (701) 123-45-67"
```

#### getValidationResult()
Возвращает результат последней успешной валидации.

```javascript
const result = validator.getValidationResult();
if (result) {
    console.log(result.e164); // "+77011234567"
    console.log(result.operator); // "Kcell"
}
```

#### isValidPhone()
Проверяет, содержит ли поле валидный номер.

```javascript
if (validator.isValidPhone()) {
    console.log('Номер корректный');
}
```

#### getE164()
Возвращает номер в международном формате E.164.

```javascript
const e164 = validator.getE164(); // "+77011234567"
```

#### getOperatorInfo()
Возвращает информацию об операторе.

```javascript
const operator = validator.getOperatorInfo();
// Возвращает: {name: "Kcell", prefix: "701"}
```

#### setValue(phone)
Устанавливает значение поля и валидирует его.

```javascript
validator.setValue('+7 701 123 45 67');
```

#### clear()
Очищает поле и сбрасывает состояние валидации.

```javascript
validator.clear();
```

### Статические методы

#### KZPhoneValidator.validatePhone(phone)
Валидирует номер без создания экземпляра класса.

```javascript
const result = KZPhoneValidator.validatePhone('+7 701 123 45 67');
console.log(result.valid); // true
```

#### KZPhoneValidator.formatPhone(phone)
Форматирует номер без создания экземпляра класса.

```javascript
const formatted = KZPhoneValidator.formatPhone('77011234567');
// "+7 (701) 123-45-67"
```

#### KZPhoneValidator.createMultiple(config)
Создает несколько валидаторов для формы с несколькими полями.

```javascript
const validators = KZPhoneValidator.createMultiple({
    primary: {
        selector: '#phone1',
        options: { realTimeValidation: true },
        callbacks: {
            onValid: (result) => console.log('Phone 1 valid:', result)
        }
    },
    secondary: {
        selector: '#phone2',
        callbacks: {
            onValid: (result) => console.log('Phone 2 valid:', result)
        }
    }
});

// Использование
if (validators.primary.isValidPhone()) {
    console.log('Основной номер корректный');
}
```

## 📱 Поддерживаемые операторы

| Префикс | Оператор | Примечание |
|---------|----------|------------|
| 701, 702, 705, 707, 708, 777, 778 | Kcell | Основные префиксы |
| 700, 771, 775, 776 | Beeline | Основные префиксы |
| 747 | Tele2 | Основной префикс |
| 709 | Altel | Основной префикс |
| 749, 779 | Резерв | Резервные префиксы |

## 🎨 Примеры интеграции

### Базовая форма с валидацией

```html
<!DOCTYPE html>
<html>
<head>
    <style>
        .valid { border-color: green; }
        .invalid { border-color: red; }
        .message { margin-top: 5px; font-size: 14px; }
        .success { color: green; }
        .error { color: red; }
    </style>
</head>
<body>
    <input type="tel" id="phone" placeholder="Введите номер телефона">
    <div id="message" class="message"></div>
    <button id="submit" disabled>Отправить</button>

    <script src="kz-phone-validator.js"></script>
    <script>
        const validator = new KZPhoneValidator('#phone');
        const submitBtn = document.getElementById('submit');
        
        validator.setCallbacks({
            onValid: (result) => {
                document.getElementById('phone').className = 'valid';
                document.getElementById('message').className = 'message success';
                document.getElementById('message').textContent = `✅ ${result.operator}`;
                submitBtn.disabled = false;
            },
            onInvalid: (error) => {
                document.getElementById('phone').className = 'invalid';
                document.getElementById('message').className = 'message error';
                document.getElementById('message').textContent = `❌ ${error.reason}`;
                submitBtn.disabled = true;
            },
            onChange: (formatted, result) => {
                if (!result && !formatted) {
                    document.getElementById('phone').className = '';
                    document.getElementById('message').className = 'message';
                    document.getElementById('message').textContent = '';
                    submitBtn.disabled = true;
                }
            }
        });
    </script>
</body>
</html>
```

### Интеграция с Bootstrap

```html
<div class="form-group">
    <label for="phone">Номер телефона</label>
    <input type="tel" class="form-control" id="phone" placeholder="+7 (7XX) XXX-XX-XX">
    <div class="invalid-feedback" id="phone-error"></div>
    <div class="valid-feedback" id="phone-success"></div>
</div>

<script>
const validator = new KZPhoneValidator('#phone');

validator.setCallbacks({
    onValid: (result) => {
        document.getElementById('phone').classList.remove('is-invalid');
        document.getElementById('phone').classList.add('is-valid');
        document.getElementById('phone-success').textContent = `${result.operator} • ${result.e164}`;
    },
    onInvalid: (error) => {
        document.getElementById('phone').classList.remove('is-valid');
        document.getElementById('phone').classList.add('is-invalid');
        document.getElementById('phone-error').textContent = error.reason;
    },
    onChange: (formatted, result) => {
        if (!result && !formatted) {
            document.getElementById('phone').classList.remove('is-valid', 'is-invalid');
        }
    }
});
</script>
```

### Интеграция с React

```jsx
import React, { useEffect, useRef, useState } from 'react';

const PhoneInput = ({ onValidPhone, onInvalidPhone }) => {
    const inputRef = useRef(null);
    const validatorRef = useRef(null);
    const [phoneData, setPhoneData] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        if (inputRef.current && !validatorRef.current) {
            validatorRef.current = new KZPhoneValidator(inputRef.current);
            
            validatorRef.current.setCallbacks({
                onValid: (result) => {
                    setPhoneData(result);
                    setError('');
                    if (onValidPhone) onValidPhone(result);
                },
                onInvalid: (error) => {
                    setPhoneData(null);
                    setError(error.reason);
                    if (onInvalidPhone) onInvalidPhone(error);
                },
                onChange: (formatted, result) => {
                    if (!result && !formatted) {
                        setPhoneData(null);
                        setError('');
                    }
                }
            });
        }
    }, [onValidPhone, onInvalidPhone]);

    return (
        <div>
            <input
                ref={inputRef}
                type="tel"
                className={`form-control ${phoneData ? 'is-valid' : error ? 'is-invalid' : ''}`}
                placeholder="+7 (7XX) XXX-XX-XX"
            />
            {phoneData && <div className="valid-feedback">{phoneData.operator}</div>}
            {error && <div className="invalid-feedback">{error}</div>}
        </div>
    );
};

export default PhoneInput;
```

### Форма с несколькими номерами

```javascript
const validators = KZPhoneValidator.createMultiple({
    primary: {
        selector: '#primary-phone',
        callbacks: {
            onValid: updateSubmitButton,
            onInvalid: updateSubmitButton
        }
    },
    backup: {
        selector: '#backup-phone',
        callbacks: {
            onValid: updateSubmitButton,
            onInvalid: updateSubmitButton
        }
    }
});

function updateSubmitButton() {
    const isPrimaryValid = validators.primary.isValidPhone();
    const isBackupValid = validators.backup.isValidPhone();
    document.getElementById('submit').disabled = !(isPrimaryValid && isBackupValid);
}

function submitForm() {
    const formData = {
        primary_phone: validators.primary.getE164(),
        primary_operator: validators.primary.getOperatorInfo().name,
        backup_phone: validators.backup.getE164(),
        backup_operator: validators.backup.getOperatorInfo().name
    };
    
    console.log('Sending:', formData);
    // Отправка данных на сервер
}
```

## 🔧 Настройка и кастомизация

### Отключение автоформатирования

```javascript
const validator = new KZPhoneValidator('#phone', {
    autoFormat: false,
    realTimeValidation: true
});
```

### Валидация только при потере фокуса

```javascript
const validator = new KZPhoneValidator('#phone', {
    realTimeValidation: false
});

// Валидация произойдет только при blur события
```

### Кастомный placeholder

```javascript
const validator = new KZPhoneValidator('#phone', {
    placeholder: "Введите казахстанский номер"
});
```

## 🐛 Обработка ошибок

Библиотека генерирует следующие типы ошибок:

- `"Введите номер телефона"` - пустое поле
- `"Номер слишком короткий"` - менее 10 цифр
- `"Номер слишком длинный"` - более 11 цифр  
- `"Номер должен начинаться с +77"` - неправильный формат
- `"Неподдерживаемый префикс оператора"` - префикс не в списке казахстанских операторов

## 📝 Список изменений

### v1.0.0
- ✅ Базовая валидация и форматирование
- ✅ Определение операторов связи
- ✅ API для интеграции с формами
- ✅ Поддержка множественных полей
- ✅ Статические методы

## 🤝 Поддержка

Если у вас есть вопросы или предложения по улучшению библиотеки, создайте issue в репозитории проекта.

## 📄 Лицензия

MIT License - используйте свободно в коммерческих и некоммерческих проектах.

// Автор библиотеки: Пинигин Артём Александрович
// Телеграм: @ArtemSogi
// GitHub: https://github.com/SOGINASA
// Телефон для связи: +7 (705) 610-11-82
// Email: artempinigin2008@gmail.com