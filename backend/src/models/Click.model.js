import mongoose, { Schema } from "mongoose";

const RETENTION_SECONDS = 90 * 24 * 60 * 60; // 90 days

const clickSchema = new Schema(
    {
        url: { type: Schema.Types.ObjectId, ref: "Url", required: true },
        
        referrer: { type: String, default: "direct" },
        device: { type: String, enum: ["desktop", "mobile", "tablet", "other"], default: "other" },
        browser: { type: String, default: "Other" },
        os: { type: String, default: "Other" },
        
        visitor: { type: String },
    },
    {
        timestamps: { createdAt: true, updatedAt: false }, // a click never changes
        versionKey: false,
    }
);


clickSchema.index({ url: 1, createdAt: -1 });


clickSchema.index({ createdAt: 1 }, { expireAfterSeconds: RETENTION_SECONDS });

const clickModel = mongoose.model("Click", clickSchema);

export default clickModel;