const mongoose = require("mongoose");

const teacherSchema = new mongoose.Schema(
    {
        id: { type: Number, required: true, unique: true },
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, trim: true, lowercase: true, unique: true },
        department: { type: String, required: true, trim: true },
        subject: { type: String, required: true, trim: true },
    },
    { versionKey: false, collection: "teachers" }
);

module.exports = mongoose.model("Teacher", teacherSchema);
