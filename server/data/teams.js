export const teams = [
    {
        id: "IND",
        name: "India",
        players: [
            { id: "IND01", name: "Rohit Sharma" },
            { id: "IND02", name: "Virat Kohli" },
            { id: "IND03", name: "Shubman Gill" },
            { id: "IND04", name: "Suryakumar Yadav" },
            { id: "IND05", name: "Rishabh Pant" },
            { id: "IND06", name: "Hardik Pandya" },
            { id: "IND07", name: "Ravindra Jadeja" },
            { id: "IND08", name: "Axar Patel" },
            { id: "IND09", name: "Kuldeep Yadav" },
            { id: "IND10", name: "Jasprit Bumrah" },
            { id: "IND11", name: "Arshdeep Singh" }
        ],
        bowlers: [
            "IND06",
            "IND07",
            "IND08",
            "IND09",
            "IND10",
            "IND11"
        ]
    },
    {
        id: "AUS",
        name: "Australia",
        players: [
            { id: "AUS01", name: "Travis Head" },
            { id: "AUS02", name: "David Warner" },
            { id: "AUS03", name: "Mitchell Marsh" },
            { id: "AUS04", name: "Glenn Maxwell" },
            { id: "AUS05", name: "Marcus Stoinis" },
            { id: "AUS06", name: "Tim David" },
            { id: "AUS07", name: "Matthew Wade" },
            { id: "AUS08", name: "Pat Cummins" },
            { id: "AUS09", name: "Mitchell Starc" },
            { id: "AUS10", name: "Adam Zampa" },
            { id: "AUS11", name: "Josh Hazlewood" }
        ],
        bowlers: [
            "AUS04",
            "AUS05",
            "AUS08",
            "AUS09",
            "AUS10",
            "AUS11"
        ]
    }
];

export const getTeamById = (teamId) => {
    return teams.find((team) => team.id === teamId);
};