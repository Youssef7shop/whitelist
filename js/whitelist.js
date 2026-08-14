// ========================================
// WHITELIST SYSTEM - TEMPORARY
// ========================================


// Temporary global status
let whitelistOpen = true;


// ----------------------------------------
// Update public status
// ----------------------------------------

function updateWhitelistUI() {

    const statusBadge =
        document.getElementById(
            "globalStatus"
        );

    const statusText =
        document.getElementById(
            "statusText"
        );

    const applyButton =
        document.getElementById(
            "applyBtn"
        );


    if (!statusBadge) return;


    if (whitelistOpen) {

        statusBadge.classList.add("open");
        statusBadge.classList.remove("closed");

        if (statusText) {

            statusText.textContent =
                "WHITELIST OPEN";

        }

        if (applyButton) {

            applyButton.textContent =
                "APPLY FOR WHITELIST";

            applyButton.href =
                "login.html";

            applyButton.classList.remove(
                "disabled"
            );

        }

    } else {

        statusBadge.classList.add("closed");
        statusBadge.classList.remove("open");

        if (statusText) {

            statusText.textContent =
                "WHITELIST CLOSED";

        }

        if (applyButton) {

            applyButton.textContent =
                "WHITELIST CLOSED";

            applyButton.removeAttribute(
                "href"
            );

            applyButton.classList.add(
                "disabled"
            );

        }

    }

}


updateWhitelistUI();



// ========================================
// WHITELIST FORM
// ========================================

const whitelistForm =
    document.getElementById(
        "whitelistForm"
    );


if (whitelistForm) {

    const currentUser =
        JSON.parse(
            localStorage.getItem(
                "currentUser"
            )
        );


    if (!currentUser) {

        window.location.href =
            "login.html";

    }


    whitelistForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            if (!whitelistOpen) {

                alert(
                    "Whitelist is currently closed."
                );

                return;

            }


            const application = {

                id: Date.now(),

                userId:
                    currentUser.id,

                username:
                    currentUser.username,

                fullName:
                    document.getElementById(
                        "fullName"
                    ).value,

                realAge:
                    document.getElementById(
                        "realAge"
                    ).value,

                country:
                    document.getElementById(
                        "country"
                    ).value,

                discord:
                    document.getElementById(
                        "discord"
                    ).value,

                characterName:
                    document.getElementById(
                        "characterName"
                    ).value,

                characterAge:
                    document.getElementById(
                        "characterAge"
                    ).value,

                characterJob:
                    document.getElementById(
                        "characterJob"
                    ).value,

                personality:
                    document.getElementById(
                        "personality"
                    ).value,

                goals:
                    document.getElementById(
                        "goals"
                    ).value,

                backstory:
                    document.getElementById(
                        "backstory"
                    ).value,

                answer1:
                    document.getElementById(
                        "answer1"
                    ).value,

                answer2:
                    document.getElementById(
                        "answer2"
                    ).value,

                answer3:
                    document.getElementById(
                        "answer3"
                    ).value,

                answer4:
                    document.getElementById(
                        "answer4"
                    ).value,

                status: "pending",

                submittedAt:
                    new Date().toISOString()

            };


            const applications =
                JSON.parse(
                    localStorage.getItem(
                        "applications"
                    ) || "[]"
                );


            applications.push(
                application
            );


            localStorage.setItem(
                "applications",
                JSON.stringify(
                    applications
                )
            );


            alert(
                "Your Whitelist application has been submitted!"
            );


            window.location.href =
                "dashboard.html";

        }
    );

}