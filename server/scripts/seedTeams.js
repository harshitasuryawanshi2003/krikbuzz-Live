import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/database.js";
import Team from "../models/Team.js";
import { teams } from "../data/teams.js";

dotenv.config();

const seedTeams = async () => {
    try {
        await connectDB();

        for (const team of teams) {
            const existingTeam = await Team.findOne({
                id: team.id
            });

            if (existingTeam) {
                console.log(`${team.name} already exists`);
                continue;
            }

            await Team.create(team);

            console.log(`${team.name} added successfully`);
        }

        console.log("Team seeding completed");

    } catch (error) {
        console.error("Team seeding failed:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

seedTeams();