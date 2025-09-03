/**
 * KZPhoneValidator - Библиотека для валидации и форматирования казахстанских номеров телефонов
 * Версия: 1.0.0
 * 
 * Использование:
 * 1. Подключите файл: <script src="kz-phone-validator.js"></script>
 * 2. Инициализируйте: const validator = new KZPhoneValidator('#phone-input');
 * 3. Настройте callbacks для обновления UI
 */

class KZPhoneValidator {
    constructor(inputSelector, options = {}) {
        // Конфигурация операторов
        this.config = {
            MOBILE_PREFIXES: new Set([
                "700", "701", "702", "705", "707", "708", "709", 
                "747", "749", "771", "775", "776", "777", "778", "779"
            ]),
            
            OPERATORS: {
                "701": "Kcell", "702": "Kcell", "705": "Kcell", 
                "707": "Kcell", "708": "Kcell", "777": "Kcell", "778": "Kcell",
                "700": "Beeline", "771": "Beeline", "775": "Beeline", "776": "Beeline",
                "747": "Tele2", "749": "Резерв",
                "709": "Altel", "779": "Резерв"
            }
        };

        // Настройки по умолчанию
        this.options = {
            autoFormat: true,           // Автоформатирование при вводе
            realTimeValidation: true,   // Валидация в реальном времени
            showOperatorInfo: true,     // Показывать информацию об операторе
            placeholder: "+7 (7XX) XXX-XX-XX",
            ...options
        };

        // Элементы DOM
        this.input = typeof inputSelector === 'string' 
            ? document.querySelector(inputSelector) 
            : inputSelector;
            
        if (!this.input) {
            throw new Error(`KZPhoneValidator: Элемент '${inputSelector}' не найден`);
        }

        // Callbacks
        this.callbacks = {
            onValid: null,      // (result) => {} - вызывается при валидном номере
            onInvalid: null,    // (error) => {} - вызывается при невалидном номере
            onChange: null,     // (formatted, result) => {} - вызывается при любом изменении
            onOperatorDetected: null // (operator, prefix) => {} - при определении оператора
        };

        // Состояние
        this.lastValidResult = null;
        this.isValid = false;

        this.init();
    }

    init() {
        // Устанавливаем placeholder
        if (this.options.placeholder) {
            this.input.placeholder = this.options.placeholder;
        }

        // Привязываем события
        this.input.addEventListener('input', (e) => this.handleInput(e));
        this.input.addEventListener('blur', () => this.handleBlur());
        this.input.addEventListener('paste', (e) => this.handlePaste(e));
        
        // Начальная валидация если есть значение
        if (this.input.value.trim()) {
            this.validateAndFormat(this.input.value);
        }
    }

    // === ПУБЛИЧНЫЕ МЕТОДЫ ===

    /**
     * Устанавливает callback функции
     * @param {Object} callbacks - Объект с callback функциями
     */
    setCallbacks(callbacks) {
        this.callbacks = { ...this.callbacks, ...callbacks };
        return this;
    }

    /**
     * Валидирует номер телефона
     * @param {string} phone - Номер для валидации
     * @returns {Object} Результат валидации
     */
    validate(phone) {
        return this.normalizePhone(phone);
    }

    /**
     * Форматирует номер телефона
     * @param {string} phone - Номер для форматирования
     * @returns {string} Отформатированный номер
     */
    format(phone) {
        return this.formatPhone(phone);
    }

    /**
     * Получает текущее состояние валидации
     * @returns {Object|null} Результат последней успешной валидации
     */
    getValidationResult() {
        return this.lastValidResult;
    }

    /**
     * Проверяет, валиден ли текущий номер
     * @returns {boolean}
     */
    isValidPhone() {
        return this.isValid;
    }

    /**
     * Устанавливает значение и валидирует его
     * @param {string} phone - Номер телефона
     */
    setValue(phone) {
        this.input.value = phone;
        this.validateAndFormat(phone);
    }

    /**
     * Очищает поле и сбрасывает валидацию
     */
    clear() {
        this.input.value = '';
        this.isValid = false;
        this.lastValidResult = null;
        this.triggerChange('', null);
    }

    /**
     * Получает номер в международном формате E.164
     * @returns {string|null} Номер в формате +7XXXXXXXXXX или null
     */
    getE164() {
        return this.lastValidResult ? this.lastValidResult.e164 : null;
    }

    /**
     * Получает информацию об операторе
     * @returns {Object|null} Информация об операторе
     */
    getOperatorInfo() {
        if (!this.lastValidResult) return null;
        return {
            name: this.lastValidResult.operator,
            prefix: this.lastValidResult.prefix
        };
    }

    // === ОБРАБОТЧИКИ СОБЫТИЙ ===

    handleInput(e) {
        let cursorPosition = e.target.selectionStart;
        const oldValue = e.target.value;
        const oldLength = oldValue.length;
        
        if (this.options.autoFormat) {
            const formatted = this.formatPhone(e.target.value);
            e.target.value = formatted;
            
            // Корректируем позицию курсора
            const newLength = formatted.length;
            if (newLength > oldLength) {
                cursorPosition += (newLength - oldLength);
            }
            
            setTimeout(() => {
                e.target.setSelectionRange(cursorPosition, cursorPosition);
            }, 0);
        }

        if (this.options.realTimeValidation) {
            this.validateAndFormat(e.target.value);
        } else {
            this.triggerChange(e.target.value, null);
        }
    }

    handleBlur() {
        // Финальная валидация при потере фокуса
        this.validateAndFormat(this.input.value);
    }

    handlePaste(e) {
        // Обрабатываем вставку номера
        setTimeout(() => {
            this.validateAndFormat(this.input.value);
        }, 0);
    }

    // === ОСНОВНАЯ ЛОГИКА ===

    validateAndFormat(phone) {
        const result = this.normalizePhone(phone);
        const formatted = this.options.autoFormat ? this.formatPhone(phone) : phone;
        
        if (result.valid) {
            this.isValid = true;
            this.lastValidResult = result;
            
            if (this.options.autoFormat && this.input.value !== result.pretty) {
                this.input.value = result.pretty;
            }
            
            this.triggerValid(result);
            
            if (this.options.showOperatorInfo && this.callbacks.onOperatorDetected) {
                this.callbacks.onOperatorDetected(result.operator, result.prefix);
            }
        } else {
            this.isValid = false;
            const digits = this.extractDigits(phone);
            
            // Не показываем ошибки для неполного ввода
            if (digits.length === 0) {
                this.lastValidResult = null;
            } else if (digits.length < 10) {
                // Номер еще вводится - не показываем ошибку
            } else {
                // Показываем ошибку только для некорректных полных номеров
                this.triggerInvalid(result);
            }
        }
        
        this.triggerChange(formatted, result.valid ? result : null);
    }

    formatPhone(value) {
        let digits = this.extractDigits(value);
        
        // Автоматически добавляем 7 если пользователь начинает с мобильного префикса
        if (digits.length > 0 && digits.length <= 3 && this.config.MOBILE_PREFIXES.has(digits.padEnd(3, '0').slice(0, 3))) {
            if (!digits.startsWith('7')) {
                digits = '7' + digits;
            }
        }
        
        // Нормализация: 8 -> 7
        if (digits.length >= 1 && digits[0] === "8") {
            digits = "7" + digits.slice(1);
        }
        
        // Ограничиваем длину
        if (digits.length > 11) digits = digits.slice(0, 11);

        // Форматируем по частям
        if (digits.length === 0) return "";
        if (digits.length <= 1) return `+${digits}`;
        if (digits.length <= 4) return `+7 (${digits.slice(1)}`;
        if (digits.length <= 7) return `+7 (${digits.slice(1, 4)}) ${digits.slice(4)}`;
        if (digits.length <= 9) return `+7 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
        
        return `+7 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7, 9)}-${digits.slice(9, 11)}`;
    }

    normalizePhone(raw) {
        if (!raw || !raw.trim()) {
            return { valid: false, reason: "Введите номер телефона" };
        }

        let digits = this.extractDigits(raw);

        // Нормализация форматов
        if (digits.length === 11 && digits[0] === "8") {
            digits = "7" + digits.slice(1);
        }
        if (digits.length === 10 && digits[0] === "7") {
            digits = "7" + digits;
        }

        // Проверка корректной длины
        if (digits.length !== 11) {
            if (digits.length < 10) {
                return { valid: false, reason: "Номер слишком короткий" };
            } else {
                return { valid: false, reason: "Номер слишком длинный" };
            }
        }

        // Проверка начала с +77
        if (!digits.startsWith("77")) {
            return { valid: false, reason: "Номер должен начинаться с +77" };
        }

        const prefix = digits.slice(1, 4);

        // Проверка мобильного номера
        if (this.config.MOBILE_PREFIXES.has(prefix)) {
            return {
                valid: true,
                e164: "+" + digits,
                pretty: this.formatPhone(digits),
                operator: this.config.OPERATORS[prefix] || "Неизвестный",
                prefix: prefix,
                raw: digits
            };
        }
        
        return { valid: false, reason: "Неподдерживаемый префикс оператора" };
    }

    // === УТИЛИТЫ ===

    extractDigits(str) {
        return (str || "").replace(/\D+/g, "");
    }

    // === CALLBACKS ===

    triggerValid(result) {
        if (this.callbacks.onValid) {
            this.callbacks.onValid(result);
        }
    }

    triggerInvalid(error) {
        if (this.callbacks.onInvalid) {
            this.callbacks.onInvalid(error);
        }
    }

    triggerChange(formatted, result) {
        if (this.callbacks.onChange) {
            this.callbacks.onChange(formatted, result);
        }
    }

    // === СТАТИЧЕСКИЕ МЕТОДЫ ===

    /**
     * Создает несколько валидаторов для формы
     * @param {Object} config - Конфигурация полей
     */
    static createMultiple(config) {
        const validators = {};
        
        Object.keys(config).forEach(key => {
            const fieldConfig = config[key];
            validators[key] = new KZPhoneValidator(fieldConfig.selector, fieldConfig.options);
            
            if (fieldConfig.callbacks) {
                validators[key].setCallbacks(fieldConfig.callbacks);
            }
        });
        
        return validators;
    }

    /**
     * Валидирует номер без создания экземпляра класса
     * @param {string} phone - Номер для валидации
     * @returns {Object} Результат валидации
     */
    static validatePhone(phone) {
        const tempValidator = new KZPhoneValidator(document.createElement('input'));
        return tempValidator.validate(phone);
    }

    /**
     * Форматирует номер без создания экземпляра класса
     * @param {string} phone - Номер для форматирования
     * @returns {string} Отформатированный номер
     */
    static formatPhone(phone) {
        const tempValidator = new KZPhoneValidator(document.createElement('input'));
        return tempValidator.format(phone);
    }
}

// Экспорт для разных сред
if (typeof module !== 'undefined' && module.exports) {
    module.exports = KZPhoneValidator;
}
if (typeof window !== 'undefined') {
    window.KZPhoneValidator = KZPhoneValidator;
}


// Автор библиотеки: Пинигин Артём Александрович
// Телеграм: @ArtemSogi
// GitHub: https://github.com/SOGINASA
// Телефон для связи: +7 (705) 610-11-82
// Email: artempinigin2008@gmail.com