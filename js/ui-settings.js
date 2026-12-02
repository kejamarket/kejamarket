// UI Settings utility – centralises theme and language handling
// Exposes `Theme` and `Language` objects on the global `window` for other scripts.

(function(){
  const Theme = {
    key: 'keja_theme',
    apply(mode){
      const isDark = mode === 'dark';
      document.documentElement.classList.toggle('dark-theme', isDark);
      document.body.classList.toggle('dark-theme', isDark);
      localStorage.setItem(this.key, mode);
    }
  };

  const Language = {
    key: 'keja_lang',
    apply(lang, showToast){
      // `applyLanguage` is defined in profile.js; we just set the select and toast.
      const select = document.getElementById('profile-lang-select');
      if (select) select.value = lang;
      if (showToast && window.app){
        const msg = lang === 'sw' ? 'Lugha imebadilishwa kuwa Kiswahili 🇰🇪' : 'Language set to English 🇬🇧';
        window.app.showToast(msg, 'success');
      }
      localStorage.setItem(this.key, lang);
      document.documentElement.lang = lang;
    }
  };

  // Export to global scope
  window.Theme = Theme;
  window.Language = Language;
})();
