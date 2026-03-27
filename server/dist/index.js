import fs from "fs";
import express, {} from "express";
import cors from "cors";
import "dotenv/config";
const PORT = process.env.PORT;
const app = express();
// enabling CORS policy access
app.use(cors({
    origin: "http://localhost:5173",
}));
app.use(express.json({ limit: "10mb" }));
app.post("/save-data", async (req, res) => {
    const data = JSON.stringify(req.body, null, 2);
    try {
        fs.writeFile("./output/output.json", data, (err) => {
            if (err) {
                console.log(err.message);
                throw new Error("Error while writing JSON");
            }
            console.log("JSON saved successfully");
            res.status(200).json({ message: "data saved on-disc" });
        });
    }
    catch (error) {
        res.status(400).json({ message: "error occurred while writing file" });
    }
});
app.listen(PORT, () => {
    console.log("Application live on port: " + PORT);
});
//# sourceMappingURL=index.js.map