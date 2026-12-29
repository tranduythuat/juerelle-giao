(function () {
    "use strict";

    var SUPPORTED_LANGS = ["vi", "en"];
    var DEFAULT_LANG = "en";

    var switcherLabels = { vi: "English", en: "Tiếng Việt" };

    function getTranslation(dict, key) {
        return dict[key];
    }

    function isSupported(lang) {
        return SUPPORTED_LANGS.indexOf(lang) !== -1;
    }

    function getLangFromURL() {
        var params = new URLSearchParams(window.location.search);
        var lang = params.get("lang");
        return isSupported(lang) ? lang : null;
    }

    function updateURL(lang) {
        try {
            var url = new URL(window.location.href);
            url.searchParams.set("lang", lang);
            window.history.replaceState({}, "", url.toString());
        } catch (e) {
            /* ignore for very old browsers */
        }
    }

    function applyTranslations(lang) {
        var translations = window.translations || {};
        var dict = translations[lang] || translations[DEFAULT_LANG] || {};

        document.documentElement.setAttribute("lang", lang);

        document.querySelectorAll("[data-i18n]").forEach(function (el) {
            var key = el.getAttribute("data-i18n");
            var value = getTranslation(dict, key);
            if (value !== undefined) {
                el.innerHTML = value;
            }
        });

        document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
            var key = el.getAttribute("data-i18n-placeholder");
            var value = getTranslation(dict, key);
            if (value !== undefined) {
                el.setAttribute("placeholder", value);
            }
        });

        var switcher = document.getElementById("langSwitcher");
        if (switcher) {
            switcher.textContent = switcherLabels[lang] || switcherLabels[DEFAULT_LANG];
            switcher.setAttribute("data-current-lang", lang);
        }
    }

    function hidePopup() {
        var overlay = document.getElementById("langOverlay");
        if (overlay) {
            overlay.classList.remove("is-visible");
        }
    }

    function showPopup() {
        var overlay = document.getElementById("langOverlay");
        if (overlay) {
            overlay.classList.add("is-visible");
        }
    }

    function selectLang(lang, options) {
        if (!isSupported(lang)) return;
        var opts = options || {};

        applyTranslations(lang);
        updateURL(lang);
        hidePopup();

        if (!opts.silent) {
            document.dispatchEvent(
                new CustomEvent("langchange", { detail: { lang: lang } })
            );
        }
    }

    function initPopupButtons() {
        document.querySelectorAll(".lang-btn").forEach(function (btn) {
            btn.addEventListener("click", function () {
                selectLang(btn.getAttribute("data-lang"));
            });
        });
    }

    function initSwitcher() {
        var switcher = document.getElementById("langSwitcher");
        if (!switcher) return;
        switcher.addEventListener("click", function () {
            var current = switcher.getAttribute("data-current-lang") || DEFAULT_LANG;
            var next = current === "vi" ? "en" : "vi";
            selectLang(next);
        });
    }

    function init() {
        initPopupButtons();
        initSwitcher();

        var urlLang = getLangFromURL();

        if (urlLang) {
            // Language is chosen via URL param; no popup needed.
            applyTranslations(urlLang);
        } else {
            // No lang param: show the language picker so the visitor can choose.
            applyTranslations(DEFAULT_LANG);
            showPopup();
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
