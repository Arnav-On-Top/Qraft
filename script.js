let qrType = document.getElementById("qrType");
let qrPreview = document.getElementById("qrPreview");
let qrColor = document.getElementById("qrColor");
let bgColor = document.getElementById("bgColor");
let generateButton = document.getElementById("generateButton");
let downloadButton = document.getElementById("downloadButton");
let copyButton = document.getElementById("copyButton");
let historyList = JSON.parse(localStorage.getItem("qrHistory")) || [];
let currentQR = "";
function getQRText() {
    let qrText = "";
    if (qrType.value === "website") {
        qrText = document.getElementById("website").value;
    }
    else if (qrType.value === "text") {
        qrText = document.getElementById("plainText").value;
    }
    else if (qrType.value === "wifi") {
        let name = document.getElementById("wifiName").value;
        let password = document.getElementById("wifiPassword").value;
        let security = document.getElementById("wifiSecurity").value;
        if (security === "nopass") {
            qrText = "WIFI:T:nopass;S:" + name + ";;";
        } else {
            qrText = "WIFI:T:" + security + ";S:" + name + ";P:" + password + ";;";
        }
    }
    else if (qrType.value === "contact") {
        let name = document.getElementById("contactName").value;
        let phone = document.getElementById("contactPhone").value;
        let email = document.getElementById("contactEmail").value;
        qrText = "BEGIN:VCARD\n";
        qrText += "VERSION:3.0\n";
        qrText += "FN:" + name + "\n";
        qrText += "TEL:" + phone + "\n";
        qrText += "EMAIL:" + email + "\n";
        qrText += "END:VCARD";
    }
    else if (qrType.value === "email") {
        qrText = "mailto:" + document.getElementById("email").value;
    }
    else if (qrType.value === "whatsapp") {
        qrText = "https://wa.me/" + document.getElementById("whatsapp").value;
    }
    else if (qrType.value === "phone") {
        qrText = "tel:" + document.getElementById("phone").value;
    }
    else if (qrType.value === "location") {
        qrText = document.getElementById("location").value;
    }
    return qrText;
}
function generateQR() {
    let qrText = getQRText();
    if (qrText.trim() === "") {
        qrPreview.innerHTML = "<p>Your QR code will appear here</p>";
        currentQR = "";
        return;
    }
    qrPreview.innerHTML = "";
    new QRCode(qrPreview, {
        text: qrText,
        width: 220,
        height: 220,
        colorDark: qrColor.value,
        colorLight: bgColor.value,
        correctLevel: QRCode.CorrectLevel.H
    });
    currentQR = qrText;
}
generateButton.addEventListener("click", function () {
    generateQR();
    if (currentQR !== "") {
        let newHistory = {
            type: qrType.value,
            content: currentQR,
            qrColor: qrColor.value,
            bgColor: bgColor.value,
            date: new Date().toLocaleDateString()
        };
        historyList.unshift(newHistory);
        if (historyList.length > 10) {
            historyList.pop();
        }
        localStorage.setItem("qrHistory", JSON.stringify(historyList));
        showHistory();
    }
});
qrType.addEventListener("change", function () {
    document.querySelectorAll(".input-group").forEach(function (group) {
        group.classList.add("hidden");
    });
    document.getElementById(qrType.value + "Input").classList.remove("hidden");
    generateQR();
});
document.querySelectorAll("input, textarea, select").forEach(function (input) {
    input.addEventListener("input", function () {
        generateQR();
    });
});
downloadButton.addEventListener("click", function () {
    let canvas = qrPreview.querySelector("canvas");
    if (canvas) {
        let image = canvas.toDataURL("image/png");
        let link = document.createElement("a");
        link.href = image;
        link.download = "qraft-qr-code.png";
        link.click();
    } else {
        alert("Generate a QR code first!");
    }
});
copyButton.addEventListener("click", function () {
    let canvas = qrPreview.querySelector("canvas");
    if (canvas) {
        canvas.toBlob(function (blob) {
            navigator.clipboard.write([
                new ClipboardItem({
                    "image/png": blob
                })
            ]);
            alert("QR Code copied!");
        });
    } else {
        alert("Generate a QR code first!");
    }
});
let presets = document.querySelectorAll(".preset");
presets.forEach(function (preset) {
    preset.addEventListener("click", function () {
        qrColor.value = preset.dataset.qr;
        bgColor.value = preset.dataset.bg;
        generateQR();
    });
});
function showHistory() {
    let historyContainer = document.getElementById("historyList");
    historyContainer.innerHTML = "";
    if (historyList.length === 0) {
        historyContainer.innerHTML = `
            <p class="empty-history">
                No QR codes created yet.
            </p>
        `;
        return;
    }
    historyList.forEach(function (item, index) {
        let historyItem = document.createElement("div");
        historyItem.className = "history-item";
        let preview = document.createElement("div");
        preview.className = "history-preview";
        new QRCode(preview, {
            text: item.content,
            width: 80,
            height: 80,
            colorDark: item.qrColor || "#000000",
            colorLight: item.bgColor || "#ffffff"
        });
        let info = document.createElement("div");
        info.className = "history-info";
        info.innerHTML = `
            <strong>${item.type}</strong>
            <p>${item.content}</p>
            <p>${item.date}</p>
        `;
        let downloadButton = document.createElement("button");
        downloadButton.textContent = "Download";
        downloadButton.addEventListener("click", function () {
            let canvas = preview.querySelector("canvas");
            if (canvas) {
                let link = document.createElement("a");
                link.href = canvas.toDataURL("image/png");
                link.download = "qraft-qr-code.png";
                link.click();
            }
        });
        let deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";
        deleteButton.addEventListener("click", function () {
            historyList.splice(index, 1);
            localStorage.setItem("qrHistory", JSON.stringify(historyList));
            showHistory();
        });
        historyItem.appendChild(preview);
        historyItem.appendChild(info);
        historyItem.appendChild(downloadButton);
        historyItem.appendChild(deleteButton);
        historyContainer.appendChild(historyItem);
    });
}
document.getElementById("clearHistory").addEventListener("click", function () {
    historyList = [];
    localStorage.removeItem("qrHistory");
    showHistory();
});
document.getElementById("themeButton").addEventListener("click", function () {
    document.body.classList.toggle("dark");
    if (document.body.classList.contains("dark")) {
        this.textContent = "Light Mode";
    } else {
        this.textContent = "Dark Mode";
    }
});
showHistory();