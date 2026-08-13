const API_URL = "https://phishguard-ai-5j91.onrender.com/predict";

const urlInput =
    document.getElementById("urlInput");


urlInput.addEventListener(
    "keydown",
    function(event) {

        if (event.key === "Enter") {
            checkURL();
        }

    }
);


function normalizeURL(url) {

    const trimmed = url.trim();

    if (
        !trimmed.startsWith("http://") &&
        !trimmed.startsWith("https://")
    ) {
        return "https://" + trimmed;
    }

    return trimmed;
}


function percentage(value) {

    return (
        Number(value) * 100
    ).toFixed(2) + "%";
}


async function checkURL() {

    let url =
        urlInput.value.trim();


    const resultBox =
        document.getElementById("result");

    const errorBox =
        document.getElementById("errorBox");

    const button =
        document.getElementById("analyzeButton");

    const buttonText =
        document.getElementById("buttonText");

    const loader =
        document.getElementById("buttonLoader");


    errorBox.classList.add("hidden");


    if (!url) {

        showError(
            "Enter a URL before starting the security analysis."
        );

        return;
    }


    url = normalizeURL(url);

    urlInput.value = url;


    button.disabled = true;

    buttonText.classList.add("hidden");

    loader.classList.remove("hidden");


    try {

        const response = await fetch(
            API_URL,
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body:
                    JSON.stringify({
                        url: url
                    })
            }
        );


        if (!response.ok) {

            throw new Error(
                "Prediction request failed."
            );

        }


        const data =
            await response.json();


        displayResult(data);


    }

    catch (error) {

        console.error(error);

        resultBox.classList.add(
            "hidden"
        );

        showError(
            "Unable to connect to the PhishGuard AI engine. Make sure the FastAPI server is running."
        );

    }

    finally {

        button.disabled = false;

        buttonText.classList.remove(
            "hidden"
        );

        loader.classList.add(
            "hidden"
        );

    }
}



function displayResult(data) {

    const resultBox =
        document.getElementById(
            "result"
        );

    const prediction =
        document.getElementById(
            "prediction"
        );

    const resultIcon =
        document.getElementById(
            "resultIcon"
        );

    const resultMessage =
        document.getElementById(
            "resultMessage"
        );

    const phishingProbability =
        Number(
            data.phishing_probability
        );

    const legitimateProbability =
        Number(
            data.legitimate_probability
        );


    const isPhishing =
        data.prediction === "phishing";


    prediction.textContent =
        isPhishing
            ? "PHISHING DETECTED"
            : "LIKELY LEGITIMATE";


    prediction.className =
        isPhishing
            ? "danger-text"
            : "safe-text";


    resultIcon.textContent =
        isPhishing
            ? "!"
            : "✓";


    resultIcon.className =
        isPhishing
            ? "result-icon danger-icon"
            : "result-icon";


    resultMessage.textContent =
        isPhishing
            ? "This URL exhibits patterns associated with phishing."
            : "No strong phishing pattern was detected by the model.";


    const confidence =
        Math.max(
            phishingProbability,
            legitimateProbability
        );


    document.getElementById(
        "confidence"
    ).textContent =
        percentage(confidence);


    document.getElementById(
        "phishingProb"
    ).textContent =
        percentage(
            phishingProbability
        );


    document.getElementById(
        "legitimateProb"
    ).textContent =
        percentage(
            legitimateProbability
        );


    document.getElementById(
        "riskValue"
    ).textContent =
        percentage(
            phishingProbability
        );


    document.getElementById(
        "analyzedUrl"
    ).textContent =
        data.url;


    const riskBar =
        document.getElementById(
            "riskBar"
        );


    riskBar.style.width =
        (
            phishingProbability
            * 100
        ) + "%";


    const recommendation =
        document.getElementById(
            "recommendation"
        );


    if (isPhishing) {

        recommendation.innerHTML =
            `
            <strong>Recommendation:</strong>
            Avoid opening this link or entering personal information.
            Verify the destination through an official source.
            `;

    }

    else {

        recommendation.innerHTML =
            `
            <strong>Recommendation:</strong>
            The model considers this URL low risk,
            but always verify unexpected links before sharing
            passwords or financial information.
            `;

    }


    resultBox.classList.remove(
        "hidden"
    );


    resultBox.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });

}



function showError(message) {

    const errorBox =
        document.getElementById(
            "errorBox"
        );

    errorBox.textContent =
        message;

    errorBox.classList.remove(
        "hidden"
    );

}