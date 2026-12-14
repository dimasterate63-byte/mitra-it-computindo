const wizard = document.querySelector("#laptopWizard");

if (wizard) {
  const steps = [...wizard.querySelectorAll(".wizard-step")];
  const stepTitle = document.querySelector("#stepTitle");
  const stepCount = document.querySelector("#stepCount");
  const progress = document.querySelector(".wizard-progress");
  const progressFill = document.querySelector("#progressFill");
  const errorBox = document.querySelector("#wizardError");
  const backButton = document.querySelector("#backButton");
  const nextButton = document.querySelector("#nextButton");
  const sendButton = document.querySelector("#sendButton");
  const summaryList = document.querySelector("#summaryList");
  let currentStep = 0;

  const fieldValue = (name) => {
    const field = wizard.querySelector(`[name="${name}"]`);
    if (field?.tagName === "SELECT") return field.value;
    return wizard.querySelector(`[name="${name}"]:checked`)?.value || "";
  };
  const textValue = (name) => wizard.querySelector(`[name="${name}"]`)?.value.trim() || "";

  function updateChoiceStyles() {
    wizard.querySelectorAll(".choice-card").forEach((card) => {
      const input = card.querySelector("input");
      card.classList.toggle("is-selected", Boolean(input?.checked));
      card.classList.toggle("is-disabled", Boolean(input?.disabled));
    });
  }

  function syncDamageChoices() {
    const condition = fieldValue("condition");
    const normalChoice = wizard.querySelector('[name="damage"][value="Normal"]');
    const damageChoices = [...wizard.querySelectorAll('[name="damage"]')].filter((choice) => choice.value !== "Normal");

    if (condition === "Normal") {
      normalChoice.checked = true;
      normalChoice.disabled = true;
      damageChoices.forEach((choice) => {
        choice.checked = false;
        choice.disabled = true;
      });
    } else if (condition === "Ada kerusakan") {
      normalChoice.checked = false;
      normalChoice.disabled = true;
      damageChoices.forEach((choice) => {
        choice.disabled = false;
      });
    } else {
      normalChoice.disabled = false;
      damageChoices.forEach((choice) => {
        choice.disabled = false;
      });
    }
    updateChoiceStyles();
  }

  function showError(message, focusSelector) {
    errorBox.textContent = message;
    errorBox.hidden = false;
    const target = focusSelector ? wizard.querySelector(focusSelector) : null;
    target?.focus();
  }

  function validateStep() {
    const errorMessages = [
      ["Pilih brand laptop terlebih dahulu.", '[name="brand"]'],
      ["Pilih series laptop terlebih dahulu.", '[name="series"]'],
      ["Pilih jenis processor terlebih dahulu.", '[name="processor"]'],
      ["Pilih generasi processor atau pilih “Belum tahu”.", '[name="generation"]'],
      ["Pilih kondisi laptop terlebih dahulu.", '[name="condition"]']
    ];

    if (currentStep < 5) {
      const [message, selector] = errorMessages[currentStep];
      if (!fieldValue(["brand", "series", "processor", "generation", "condition"][currentStep])) {
        showError(message, selector);
        return false;
      }
    }

    if (currentStep === 5 && fieldValue("condition") === "Ada kerusakan") {
      const selectedDamage = wizard.querySelectorAll('[name="damage"]:checked:not([value="Normal"])');
      if (!selectedDamage.length) {
        showError("Pilih minimal satu kerusakan, atau kembali dan pilih kondisi Normal.", '[name="damage"]:not(:disabled)');
        return false;
      }
    }

    if (currentStep === 6) {
      const purpose = fieldValue("purpose");
      const name = textValue("fullName");
      const phone = textValue("phone");
      const digitCount = phone.replace(/\D/g, "").length;

      if (!purpose) {
        showError("Pilih keperluan jual atau tukar tambah.", '[name="purpose"]');
        return false;
      }
      if (!name) {
        showError("Isi nama lengkap terlebih dahulu.", '[name="fullName"]');
        return false;
      }
      if (!phone || !/^[+0-9\s().-]+$/.test(phone) || digitCount < 9 || digitCount > 15) {
        showError("Isi nomor WhatsApp yang valid, termasuk kode negara jika menggunakan nomor luar Indonesia.", '[name="phone"]');
        return false;
      }
    }

    errorBox.hidden = true;
    return true;
  }

  function renderSummary() {
    const damages = [...wizard.querySelectorAll('[name="damage"]:checked')].map((item) => item.value);
    const rows = [
      ["Keperluan", fieldValue("purpose")],
      ["Brand", fieldValue("brand")],
      ["Series", fieldValue("series")],
      ["Processor", fieldValue("processor")],
      ["Generasi processor", fieldValue("generation")],
      ["Kondisi", fieldValue("condition")],
      ["Kerusakan", damages.length ? damages.join(", ") : "Normal"],
      ["Nama lengkap", textValue("fullName")],
      ["Merek / model", textValue("model") || "Belum diisi"],
      ["Nomor WhatsApp", textValue("phone")]
    ];

    summaryList.replaceChildren();
    rows.forEach(([label, value]) => {
      const term = document.createElement("dt");
      const description = document.createElement("dd");
      term.textContent = label;
      description.textContent = value;
      summaryList.append(term, description);
    });

    const message = [
      "Halo Admin MITRA IT COMPUTINDO, saya ingin konsultasi jual / tukar tambah laptop.",
      "",
      "*Detail laptop*",
      `Keperluan: ${fieldValue("purpose")}`,
      `Brand: ${fieldValue("brand")}`,
      `Series: ${fieldValue("series")}`,
      `Processor: ${fieldValue("processor")}`,
      `Generasi processor: ${fieldValue("generation")}`,
      `Kondisi: ${fieldValue("condition")}`,
      `Kerusakan: ${damages.length ? damages.join(", ") : "Normal"}`,
      `Merek / model: ${textValue("model") || "Belum diisi"}`,
      "",
      "*Data diri*",
      `Nama: ${textValue("fullName")}`,
      `Nomor WhatsApp: ${textValue("phone")}`,
      "",
      "Mohon dibantu informasi selanjutnya. Terima kasih."
    ].join("\n");

    sendButton.href = `https://wa.me/6285210818500?text=${encodeURIComponent(message)}`;
  }

  function showStep(index) {
    currentStep = index;
    steps.forEach((step, stepIndex) => {
      step.hidden = stepIndex !== currentStep;
      step.classList.toggle("is-active", stepIndex === currentStep);
    });

    const title = steps[currentStep].dataset.title;
    stepTitle.textContent = title;
    stepCount.textContent = `Langkah ${currentStep + 1} dari ${steps.length}`;
    progress.setAttribute("aria-valuenow", String(currentStep + 1));
    progressFill.style.width = `${((currentStep + 1) / steps.length) * 100}%`;
    backButton.textContent = currentStep === 0 ? "← Kembali ke beranda" : "← Kembali";
    nextButton.hidden = currentStep === steps.length - 1;
    sendButton.hidden = currentStep !== steps.length - 1;
    errorBox.hidden = true;

    if (currentStep === steps.length - 1) renderSummary();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  wizard.addEventListener("change", (event) => {
    if (event.target.name === "condition") syncDamageChoices();
    updateChoiceStyles();
    errorBox.hidden = true;
  });

  wizard.addEventListener("input", () => {
    errorBox.hidden = true;
  });

  backButton.addEventListener("click", () => {
    if (currentStep === 0) {
      window.location.href = "index.html#jual-beli";
      return;
    }
    showStep(currentStep - 1);
  });

  nextButton.addEventListener("click", () => {
    if (!validateStep()) return;
    if (currentStep === 4) syncDamageChoices();
    showStep(Math.min(currentStep + 1, steps.length - 1));
  });

  syncDamageChoices();
  updateChoiceStyles();
  showStep(0);
}
