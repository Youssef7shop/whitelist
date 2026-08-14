// ========================================
// AUTH SYSTEM - TEMPORARY VERSION
// ========================================


// REGISTER
const registerForm =
    document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            const username =
                document.getElementById(
                    "registerUsername"
                ).value.trim();

            const email =
                document.getElementById(
                    "registerEmail"
                ).value.trim();

            const password =
                document.getElementById(
                    "registerPassword"
                ).value;

            const confirm =
                document.getElementById(
                    "registerConfirm"
                ).value;

            const message =
                document.getElementById(
                    "registerMessage"
                );


            if (password !== confirm) {

                message.textContent =
                    "Passwords do not match.";

                message.className =
                    "message error";

                return;
            }


            if (password.length < 6) {

                message.textContent =
                    "Password must contain at least 6 characters.";

                message.className =
                    "message error";

                return;
            }


            const users =
                JSON.parse(
                    localStorage.getItem("users") || "[]"
                );


            const exists =
                users.find(
                    user => user.email === email
                );


            if (exists) {

                message.textContent =
                    "An account with this email already exists.";

                message.className =
                    "message error";

                return;
            }


            const newUser = {

                id: Date.now(),

                username: username,

                email: email,

                password: password,

                role: "player",

                whitelistStatus: "none"

            };


            users.push(newUser);


            localStorage.setItem(
                "users",
                JSON.stringify(users)
            );


            message.textContent =
                "Account created successfully. Redirecting to Login...";

            message.className =
                "message success";


            setTimeout(() => {

                window.location.href =
                    "login.html";

            }, 1500);

        }
    );
}



// LOGIN
const loginForm =
    document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            const email =
                document.getElementById(
                    "loginEmail"
                ).value.trim();

            const password =
                document.getElementById(
                    "loginPassword"
                ).value;


            const message =
                document.getElementById(
                    "loginMessage"
                );


            const users =
                JSON.parse(
                    localStorage.getItem("users") || "[]"
                );


            const user =
                users.find(
                    item =>
                        item.email === email &&
                        item.password === password
                );


            if (!user) {

                message.textContent =
                    "Incorrect email or password.";

                message.className =
                    "message error";

                return;
            }


            localStorage.setItem(
                "currentUser",
                JSON.stringify(user)
            );


            if (user.role === "admin") {

                window.location.href =
                    "admin.html";

            } else {

                window.location.href =
                    "dashboard.html";

            }

        }
    );
}



// LOGOUT
const logoutButton =
    document.getElementById("logoutBtn");

if (logoutButton) {

    logoutButton.addEventListener(
        "click",
        function () {

            localStorage.removeItem(
                "currentUser"
            );

            window.location.href =
                "login.html";

        }
    );
}



// PROTECT DASHBOARD
if (
    window.location.pathname.includes(
        "dashboard.html"
    )
) {

    const currentUser =
        JSON.parse(
            localStorage.getItem(
                "currentUser"
            )
        );


    if (!currentUser) {

        window.location.href =
            "login.html";

    } else {

        const name =
            document.getElementById(
                "playerName"
            );

        if (name) {

            name.textContent =
                currentUser.username;

        }

    }

}



// PROTECT ADMIN
if (
    window.location.pathname.includes(
        "admin.html"
    )
) {

    const currentUser =
        JSON.parse(
            localStorage.getItem(
                "currentUser"
            )
        );


    if (
        !currentUser ||
        currentUser.role !== "admin"
    ) {

        window.location.href =
            "login.html";

    }

}