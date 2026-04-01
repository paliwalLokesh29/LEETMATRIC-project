document.addEventListener("DOMContentLoaded", function () {

    const searchButton = document.getElementById("search-btn");
    const usernameInput = document.getElementById("user-input");
    const statsContainer = document.querySelector(".stats-container");
    const easyProgressCircle = document.querySelector(".easy-progress");
    const mediumProgressCircle = document.querySelector(".medium-progress");
    const hardProgressCircle = document.querySelector(".hard-progress");
    const easyLabel = document.getElementById("easy-label");
    const mediumLabel = document.getElementById("medium-label");
    const hardLabel = document.getElementById("hard-label");
    const cardStatsContainer = document.querySelector(".stats-cards");

    // ✅ Username validation
    function validateUsername(username) {
        if (username.trim() === "") {
            alert("Username should not be empty");
            return false;
        }
        const regex = /^[a-zA-Z0-9_-]{1,15}$/;
        if (!regex.test(username)) {
            alert("Invalid Username");
            return false;
        }
        return true;
    }

    // ✅ Fetch User Data (GraphQL + proxy)
    async function fetchUserDetails(username) {
        try {
            searchButton.textContent = "Searching...";
            searchButton.disabled = true;

            const proxyUrl = "https://proxy.cors.sh/";
            const targetUrl = "https://leetcode.com/graphql/";

            const myHeaders = new Headers();
            myHeaders.append("content-type", "application/json");
            myHeaders.append("x-cors-api-key", "temp");

            const graphql = JSON.stringify({
                query: `
                query userSessionProgress($username: String!) {
                  allQuestionsCount {
                    difficulty
                    count
                  }
                  matchedUser(username: $username) {
                    submitStats {
                      acSubmissionNum {
                        difficulty
                        count
                        submissions
                      }
                      totalSubmissionNum {
                        difficulty
                        count
                        submissions
                      }
                    }
                  }
                }`,
                variables: { username }
            });

            const requestOptions = {
                method: "POST",
                headers: myHeaders,
                body: graphql,
            };

            const response = await fetch(proxyUrl + targetUrl, requestOptions);

            if (!response.ok) {
                throw new Error("Unable to fetch user details");
            }

            const parsedData = await response.json();
            console.log("DATA:", parsedData);

            displayUserData(parsedData);

        } catch (error) {
            console.error(error);
            statsContainer.innerHTML = `<p>${error.message}</p>`;
        } finally {
            searchButton.textContent = "Search";
            searchButton.disabled = false;
        }
    }

    // ✅ Update Progress (SAFE)
    function updateProgress(solved, total, label, circle) {
        const progressDegree = total === 0 ? 0 : (solved / total) * 100;
        circle.style.setProperty("--progress-degree", `${progressDegree}%`);
        label.textContent = `${solved}/${total}`;
    }

    // ✅ Display Data
    function displayUserData(parsedData) {

        if (!parsedData.data || !parsedData.data.matchedUser) {
            statsContainer.innerHTML = "<p>User not found</p>";
            return;
        }

        const allQ = parsedData.data.allQuestionsCount;
        const stats = parsedData.data.matchedUser.submitStats;

        // totals
        const totalEasy = allQ.find(q => q.difficulty === "Easy").count;
        const totalMedium = allQ.find(q => q.difficulty === "Medium").count;
        const totalHard = allQ.find(q => q.difficulty === "Hard").count;

        // solved
        const solvedEasy = stats.acSubmissionNum.find(q => q.difficulty === "Easy").count;
        const solvedMedium = stats.acSubmissionNum.find(q => q.difficulty === "Medium").count;
        const solvedHard = stats.acSubmissionNum.find(q => q.difficulty === "Hard").count;

        updateProgress(solvedEasy, totalEasy, easyLabel, easyProgressCircle);
        updateProgress(solvedMedium, totalMedium, mediumLabel, mediumProgressCircle);
        updateProgress(solvedHard, totalHard, hardLabel, hardProgressCircle);

        // cards safe handling
        const totalSub = stats.totalSubmissionNum || stats.acSubmissionNum;

        cardStatsContainer.innerHTML = `
            <div class="card">
                <h4>Overall Submissions</h4>
                <p>${totalSub[0]?.submissions || totalSub[0]?.count || 0}</p>
            </div>
            <div class="card">
                <h4>Easy Submissions</h4>
                <p>${totalSub[1]?.submissions || totalSub[1]?.count || 0}</p>
            </div>
            <div class="card">
                <h4>Medium Submissions</h4>
                <p>${totalSub[2]?.submissions || totalSub[2]?.count || 0}</p>
            </div>
            <div class="card">
                <h4>Hard Submissions</h4>
                <p>${totalSub[3]?.submissions || totalSub[3]?.count || 0}</p>
            </div>
        `;
    }

    // ✅ Button Click
    searchButton.addEventListener("click", function () {
        const username = usernameInput.value;
        if (validateUsername(username)) {
            fetchUserDetails(username);
        }
    });

});