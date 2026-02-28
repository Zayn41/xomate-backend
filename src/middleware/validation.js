import { z } from "zod";

const roomIdSchema = z.object({
    roomId: z.string()
        .length(6, "Room ID must be exactly 6 characters")
        .trim()
        .transform(v => v.toUpperCase())
});

export const validateRoomId = (req, res, next) => {
    try {
        const validated = roomIdSchema.parse(req.params);
        req.params.roomId = validated.roomId;
        next();
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.errors ? error.errors[0].message : "Invalid Room ID format"
        });
    }
};
