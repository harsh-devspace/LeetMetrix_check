document.addEventListener('DOMContentLoaded', function () {

    const searchBtn = document.getElementById('search-btn');
    const usernameInput = document.getElementById('user-input');
    const statsContainer = document.querySelector('.stats-conatiner');
    const easyProgressCircle = document.querySelector('.easy-progress');
    const mediumProgressCircle = document.querySelector('.mid-progress');
    const hardProgressCircle = document.querySelector('.hard-progress');
    const easyLabel = document.getElementById('easy-label');
    const mediumLabel = document.getElementById('mid-label');
    const hardLabel = document.getElementById('hard-label');
    const cardsStatsContainer = document.querySelector('.stats-card');


    function validateUsername(username) {
        const regex = /^[a-zA-Z0-9_-]{3,20}$/;
        let isMatching = regex.test(username);

        if (username.trim() == "") {
            alert("Enter the username first");
            return false;
        } else if (!isMatching) {
            alert("Enter valid username!")
            return false;
        }
        return true;
    }

    async function fetchUserDetails(username) {

        try {
            searchBtn.textContent = "Searching...";
            searchBtn.disabled = true;
            statsContainer.style.setProperty("display", "none");

            // const proxyUrl = `https://cors-anywhere.herokuapp.com/`;
            // const proxyUrl = `https://api.allorigins.win/raw?url=`;
            // const targetUrl = `https://leetcode.com/graphql/`;
            const targetUrl = `/api/leetcode`;

            const myHeaders = new Headers();
            myHeaders.append("Content-Type", "application/json");

            const graphql = JSON.stringify({
                query: "\n    query userSessionProgress($username: String!) {\n  allQuestionsCount {\n    difficulty\n    count\n  }\n  matchedUser(username: $username) {\n    submitStats {\n      acSubmissionNum {\n        difficulty\n        count\n        submissions\n      }\n      totalSubmissionNum {\n        difficulty\n        count\n        submissions\n      }\n    }\n  }\n}\n    ",
                variables: { "username": `${username}` }
            });

            const requestOptions = {
                method: 'POST',
                headers: myHeaders,
                body: graphql,
                redirect: 'follow'
            }

            // const response = await fetch(proxyUrl + targetUrl, requestOptions);
            // const response = await fetch(proxyUrl + encodeURIComponent(targetUrl), requestOptions);
            const response = await fetch(targetUrl, requestOptions);

            if (!response.ok) {
                throw new Error("unable to fetch the user details.");
            }

            const parsedData = await response.json();
            console.log("Logging data: ", parsedData);

            displayUserData(parsedData);

        } catch (error) {
            statsContainer.innerHTML = `<p style="color: red;">Username Not Found.</p>`
        }
        finally {
            searchBtn.textContent = "Search";
            searchBtn.disabled = false;
            statsContainer.style.setProperty("display", "block");
        }
    }

    function updateProgress(solved, total, label, circle) {
        const progressDegree = (solved / total) * 100;
        circle.style.setProperty("--progress-degree", `${progressDegree}%`);
        label.textContent = `${solved}/${total}`;
    }

    function displayUserData(parsedData) {
        const totalQues = parsedData.data.allQuestionsCount[0].count;
        const totalEasyQues = parsedData.data.allQuestionsCount[1].count;
        const totalMediumQues = parsedData.data.allQuestionsCount[2].count;
        const totalHardQues = parsedData.data.allQuestionsCount[3].count;
        // console.log(totalQues, totalEasy, totalMedium, totalHard);

        const solveTotalQues = parsedData.data.matchedUser.submitStats.acSubmissionNum[0].count;
        const solveEasyQues = parsedData.data.matchedUser.submitStats.acSubmissionNum[1].count;
        const solveMediumQues = parsedData.data.matchedUser.submitStats.acSubmissionNum[2].count;
        const solveHardQues = parsedData.data.matchedUser.submitStats.acSubmissionNum[3].count;

        updateProgress(solveEasyQues, totalEasyQues, easyLabel, easyProgressCircle);
        updateProgress(solveMediumQues, totalMediumQues, mediumLabel, mediumProgressCircle);
        updateProgress(solveHardQues, totalHardQues, hardLabel, hardProgressCircle);

        const cardsData = [
            {
                label: 'Total Submissions',
                value: parsedData.data.matchedUser.submitStats.totalSubmissionNum[0].submissions
            },
            {
                label: 'Easy Submissions',
                value: parsedData.data.matchedUser.submitStats.totalSubmissionNum[1].submissions
            },
            {
                label: 'Medium Submissions',
                value: parsedData.data.matchedUser.submitStats.totalSubmissionNum[2].submissions
            },
            {
                label: 'Hard Submissions',
                value: parsedData.data.matchedUser.submitStats.totalSubmissionNum[3].submissions
            }
        ];

        // console.log(cardsData[0].value);
        // console.log(cardsData[1].value);
        // console.log(cardsData[2].value);
        // console.log(cardsData[3].value);
        console.log(cardsData);

        cardsStatsContainer.innerHTML = cardsData.map(
            data => {
                return `
                    <div class="card">
                        <h3>${data.label}</h3>
                        <p>${data.value}</p>
                    </div>
                `
            }
        ).join("")


    }


    searchBtn.addEventListener('click', function () {
        statsContainer.style.setProperty("display", "none");
        const username = usernameInput.value;
        console.log("logging username: ", username);


        if (validateUsername(username)) {
            fetchUserDetails(username);
        }

    })
})