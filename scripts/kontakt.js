document.addEventListener("DOMContentLoaded", () => {
    const body = document.body;

    // ===========================
    // Elemente
    // ===========================

    const darkModeToggle = document.getElementById("dark-mode-toggle");
    const darkModeIcon = darkModeToggle?.querySelector("i");

    const contactForm = document.getElementById("contact-form");
    const formStatus = document.getElementById("form-status");
    const yearElement = document.getElementById("current-year");

    const nameField = document.getElementById("name");
    const emailField = document.getElementById("email");
    const subjectField = document.getElementById("subject");
    const messageField = document.getElementById("message");

    const validationFields = [
        nameField,
        emailField,
        messageField
    ].filter(Boolean);

    // ===========================
    // Hilfsfunktionen
    // ===========================

    function setFormStatus(message, type = "info") {
        if (!formStatus) return;

        formStatus.textContent = message;
        formStatus.classList.remove(
            "is-info",
            "is-success",
            "is-error"
        );

        if (message) {
            formStatus.classList.add(`is-${type}`);
        }
    }

    function clearFormStatus() {
        if (!formStatus) return;

        formStatus.textContent = "";
        formStatus.classList.remove(
            "is-info",
            "is-success",
            "is-error"
        );
    }

    // ===========================
    // Dark Mode
    // ===========================

    function updateThemeIcon(isDarkMode) {
        if (!darkModeToggle || !darkModeIcon) return;

        darkModeIcon.classList.toggle("fa-sun", isDarkMode);
        darkModeIcon.classList.toggle("fa-moon", !isDarkMode);

        darkModeToggle.setAttribute(
            "aria-pressed",
            String(isDarkMode)
        );

        darkModeToggle.setAttribute(
            "aria-label",
            isDarkMode
                ? "Light Mode aktivieren"
                : "Dark Mode aktivieren"
        );
    }

    let savedTheme = null;

    try {
        savedTheme = localStorage.getItem("theme");
    } catch (error) {
        // Die Seite funktioniert auch ohne verfügbaren Local Storage.
    }

    const prefersDarkMode = window.matchMedia?.(
        "(prefers-color-scheme: dark)"
    ).matches ?? false;

    const shouldUseDarkMode =
        savedTheme === "dark" ||
        (savedTheme !== "light" && prefersDarkMode);

    body.classList.toggle("dark-mode", shouldUseDarkMode);
    updateThemeIcon(shouldUseDarkMode);

    darkModeToggle?.addEventListener("click", () => {
        const isDarkMode = body.classList.toggle("dark-mode");

        try {
            localStorage.setItem(
                "theme",
                isDarkMode ? "dark" : "light"
            );
        } catch (error) {
            // Der Theme-Wechsel bleibt auch ohne Speicherung aktiv.
        }

        updateThemeIcon(isDarkMode);
    });

    // ===========================
    // Custom Dropdown: Betreff
    // ===========================

    const customSelect = document.querySelector(".custom-select");

    if (customSelect) {
        const trigger = customSelect.querySelector(
            ".custom-select-trigger"
        );
        const triggerText = trigger?.querySelector("span");
        const optionsList = customSelect.querySelector(
            ".custom-select-options"
        );
        const hiddenInput = customSelect.querySelector(
            'input[type="hidden"]'
        );
        const optionElements = optionsList
            ? Array.from(optionsList.querySelectorAll('[role="option"]'))
            : [];

        function closeDropdown() {
            customSelect.classList.remove("is-open");

            if (trigger) {
                trigger.setAttribute("aria-expanded", "false");
            }

            if (optionsList) {
                optionsList.hidden = true;
            }
        }

        function openDropdown() {
            if (!trigger || !optionsList) return;

            customSelect.classList.add("is-open");
            trigger.setAttribute("aria-expanded", "true");
            optionsList.hidden = false;
        }

        function selectOption(option) {
            if (!option || !hiddenInput || !triggerText) return;

            const selectedValue = option.dataset.value;
            const selectedText = option.textContent.trim();

            if (!selectedValue) return;

            hiddenInput.value = selectedValue;
            triggerText.textContent = selectedText;

            optionElements.forEach((item) => {
                item.setAttribute(
                    "aria-selected",
                    String(item === option)
                );
            });

            trigger?.classList.remove("is-invalid");
            clearFormStatus();
            closeDropdown();
            trigger?.focus();
        }

        if (trigger && optionsList && hiddenInput && triggerText) {
            // Optionen für Tastaturbedienung fokussierbar machen.
            optionElements.forEach((option) => {
                option.setAttribute("tabindex", "-1");
            });

            trigger.addEventListener("click", () => {
                const isOpen =
                    customSelect.classList.contains("is-open");

                if (isOpen) {
                    closeDropdown();
                } else {
                    openDropdown();
                }
            });

            optionElements.forEach((option, index) => {
                option.addEventListener("click", () => {
                    selectOption(option);
                });

                option.addEventListener("keydown", (event) => {
                    let nextIndex = index;

                    if (event.key === "ArrowDown") {
                        nextIndex = (index + 1) % optionElements.length;
                    } else if (event.key === "ArrowUp") {
                        nextIndex =
                            (index - 1 + optionElements.length) %
                            optionElements.length;
                    } else if (event.key === "Home") {
                        nextIndex = 0;
                    } else if (event.key === "End") {
                        nextIndex = optionElements.length - 1;
                    } else if (
                        event.key === "Enter" ||
                        event.key === " "
                    ) {
                        event.preventDefault();
                        selectOption(option);
                        return;
                    } else if (event.key === "Escape") {
                        event.preventDefault();
                        closeDropdown();
                        trigger.focus();
                        return;
                    } else {
                        return;
                    }

                    event.preventDefault();
                    optionElements[nextIndex]?.focus();
                });
            });

            trigger.addEventListener("keydown", (event) => {
                if (
                    event.key === "ArrowDown" ||
                    event.key === "Enter" ||
                    event.key === " "
                ) {
                    event.preventDefault();
                    openDropdown();
                    optionElements[0]?.focus();
                }
            });

            document.addEventListener("click", (event) => {
                if (!customSelect.contains(event.target)) {
                    closeDropdown();
                }
            });

            document.addEventListener("keydown", (event) => {
                if (event.key === "Escape" &&
                    customSelect.classList.contains("is-open")) {
                    closeDropdown();
                    trigger.focus();
                }
            });

            // Vorhandenen Wert beim Laden der Seite berücksichtigen.
            const initiallySelectedOption = optionElements.find(
                (option) => option.dataset.value === hiddenInput.value
            );

            if (initiallySelectedOption) {
                triggerText.textContent =
                    initiallySelectedOption.textContent.trim();

                initiallySelectedOption.setAttribute(
                    "aria-selected",
                    "true"
                );
            } else {
                optionElements.forEach((option) => {
                    option.setAttribute("aria-selected", "false");
                });
            }

            // Dropdown beim Zurücksetzen des Formulars zurücksetzen.
            contactForm?.addEventListener("reset", () => {
                hiddenInput.value = "";
                triggerText.textContent = "Betreff auswählen";

                optionElements.forEach((option) => {
                    option.setAttribute("aria-selected", "false");
                });

                trigger.classList.remove("is-invalid");
                closeDropdown();
                clearFormStatus();
            });
        }
    }

    // ===========================
    // Kontaktformular: Validierung
    // ===========================

    const subjectTrigger = document.querySelector(
        ".custom-select-trigger"
    );

    validationFields.forEach((field) => {
        field.addEventListener("input", () => {
            if (field.checkValidity()) {
                field.classList.remove("is-invalid");
            }

            clearFormStatus();
        });
    });

    contactForm?.addEventListener("submit", (event) => {
        event.preventDefault();

        if (!formStatus) return;

        // Textfelder und E-Mail-Adresse überprüfen.
        validationFields.forEach((field) => {
            field.classList.toggle(
                "is-invalid",
                !field.checkValidity()
            );
        });

        // Betreff überprüfen.
        const subjectInvalid = !subjectField?.value;

        subjectTrigger?.classList.toggle(
            "is-invalid",
            subjectInvalid
        );

        const firstInvalidField = validationFields.find(
            (field) => !field.checkValidity()
        );

        if (firstInvalidField || subjectInvalid) {
            setFormStatus(
                "Bitte überprüfe deine Angaben. Es fehlen noch Pflichtfelder oder sie sind ungültig.",
                "error"
            );

            if (firstInvalidField) {
                firstInvalidField.focus();
            } else {
                subjectTrigger?.focus();
            }

            return;
        }

        setFormStatus(
            "Deine Angaben sind vollständig und gültig. Der Versand ist aktuell noch deaktiviert.",
            "info"
        );
    });

    // ===========================
    // Jahreszahl im Footer
    // ===========================

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }
});
