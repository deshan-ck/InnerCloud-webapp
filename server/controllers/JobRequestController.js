import { PrismaClient } from "@prisma/client";
import multer from "multer";
import path from "path";
import fs from "fs";

const prisma = new PrismaClient();

// Configure multer for job attachments
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = "uploads/job-attachments";
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|doc|docx|txt|png|jpg|jpeg|zip/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    if (extname) {
      return cb(null, true);
    }
    cb(new Error("Only documents and images are allowed"));
  },
}).array("attachments", 5);

// Create Job Request
export const createJobRequest = async (req, res) => {
  try {
    const userId = req.userId;
    const {
      title,
      description,
      category,
      subcategory,
      requiredSkills,
      deliverables,
      timeline,
      budgetMin,
      budgetMax,
      status = "DRAFT"
    } = req.body;

    if (!title || !description || !category || !timeline || !budgetMin || !budgetMax) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Parse requiredSkills if it's a JSON string
    let skillsArray = [];
    if (requiredSkills) {
      if (typeof requiredSkills === 'string') {
        try {
          skillsArray = JSON.parse(requiredSkills);
        } catch (e) {
          skillsArray = [requiredSkills];
        }
      } else if (Array.isArray(requiredSkills)) {
        skillsArray = requiredSkills;
      }
    }

    const jobRequest = await prisma.jobRequest.create({
      data: {
        title,
        description,
        category,
        subcategory,
        requiredSkills: skillsArray,
        deliverables,
        timeline: parseInt(timeline),
        budgetMin: parseInt(budgetMin),
        budgetMax: parseInt(budgetMax),
        status,
        buyerId: userId,
        attachments: req.attachmentPaths || [],
      },
    });

    console.log("Job request created:", { id: jobRequest.id, buyerId: jobRequest.buyerId, status: jobRequest.status });
    res.status(201).json({ message: "Job request created successfully", jobRequest });
  } catch (error) {
    console.error("Create job request error:", error);
    res.status(500).json({ error: "Failed to create job request" });
  }
};

// Upload attachments middleware
export const uploadAttachments = (req, res, next) => {
  upload(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    if (req.files) {
      req.attachmentPaths = req.files.map(file => file.path);
    }
    next();
  });
};

// Get all job requests for buyer
export const getMyJobRequests = async (req, res) => {
  try {
    const userId = req.userId;
    const { status } = req.query;

    console.log("Fetching job requests for userId:", userId, "with status filter:", status);

    const where = { buyerId: userId };
    if (status) {
      where.status = status;
    }

    const jobRequests = await prisma.jobRequest.findMany({
      where,
      include: {
        _count: {
          select: { shortlistedFreelancers: true }
        }
      },
      orderBy: { createdAt: "desc" },
    });

    console.log("Found job requests:", jobRequests.length);
    res.json({ jobRequests });
  } catch (error) {
    console.error("Get job requests error:", error);
    res.status(500).json({ error: "Failed to fetch job requests" });
  }
};

// Get all published job requests (for sellers)
export const getAllPublishedJobRequests = async (req, res) => {
  try {
    const { category, search } = req.query;

    const where = { status: "OPEN" };
    
    if (category && category !== "all") {
      where.category = category;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const jobRequests = await prisma.jobRequest.findMany({
      where,
      include: {
        buyer: {
          select: {
            id: true,
            fullName: true,
            email: true,
            isOrganization: true,
            organizationName: true,
          }
        },
        _count: {
          select: { shortlistedFreelancers: true }
        }
      },
      orderBy: { createdAt: "desc" },
    });

    console.log("Found published job requests:", jobRequests.length);
    res.json({ jobRequests });
  } catch (error) {
    console.error("Get published job requests error:", error);
    res.status(500).json({ error: "Failed to fetch job requests" });
  }
};

// Get single job request
export const getJobRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const jobRequest = await prisma.jobRequest.findUnique({
      where: { id: parseInt(id) },
      include: {
        buyer: {
          select: {
            id: true,
            fullName: true,
            email: true,
            isOrganization: true,
            organizationName: true,
          }
        },
        shortlistedFreelancers: {
          orderBy: { rank: "asc" }
        },
      },
    });

    if (!jobRequest) {
      return res.status(404).json({ error: "Job request not found" });
    }

    if (jobRequest.buyerId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    res.json({ jobRequest });
  } catch (error) {
    console.error("Get job request error:", error);
    res.status(500).json({ error: "Failed to fetch job request" });
  }
};

// Update job request (only if not finalized)
export const updateJobRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    const updateData = req.body;

    const jobRequest = await prisma.jobRequest.findUnique({
      where: { id: parseInt(id) },
    });

    if (!jobRequest) {
      return res.status(404).json({ error: "Job request not found" });
    }

    if (jobRequest.buyerId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    if (jobRequest.status === "COMPLETED") {
      return res.status(400).json({ error: "Cannot update completed job request" });
    }

    // Convert numeric fields from string to integer
    if (updateData.timeline) {
      updateData.timeline = parseInt(updateData.timeline);
    }
    if (updateData.budgetMin) {
      updateData.budgetMin = parseInt(updateData.budgetMin);
    }
    if (updateData.budgetMax) {
      updateData.budgetMax = parseInt(updateData.budgetMax);
    }

    // Handle file attachments if new files uploaded
    if (req.attachmentPaths) {
      updateData.attachments = [...jobRequest.attachments, ...req.attachmentPaths];
    }

    const updated = await prisma.jobRequest.update({
      where: { id: parseInt(id) },
      data: updateData,
    });

    res.json({ message: "Job request updated successfully", jobRequest: updated });
  } catch (error) {
    console.error("Update job request error:", error);
    res.status(500).json({ error: "Failed to update job request" });
  }
};

// Close job request
export const closeJobRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const jobRequest = await prisma.jobRequest.findUnique({
      where: { id: parseInt(id) },
    });

    if (!jobRequest) {
      return res.status(404).json({ error: "Job request not found" });
    }

    if (jobRequest.buyerId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    const updated = await prisma.jobRequest.update({
      where: { id: parseInt(id) },
      data: {
        status: "CLOSED",
        closedAt: new Date(),
      },
    });

    res.json({ message: "Job request closed successfully", jobRequest: updated });
  } catch (error) {
    console.error("Close job request error:", error);
    res.status(500).json({ error: "Failed to close job request" });
  }
};

// Cancel job request
export const cancelJobRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const jobRequest = await prisma.jobRequest.findUnique({
      where: { id: parseInt(id) },
    });

    if (!jobRequest) {
      return res.status(404).json({ error: "Job request not found" });
    }

    if (jobRequest.buyerId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    if (jobRequest.status === "FREELANCER_SELECTED") {
      return res.status(400).json({ error: "Cannot cancel after freelancer selection" });
    }

    const updated = await prisma.jobRequest.update({
      where: { id: parseInt(id) },
      data: {
        status: "CANCELLED",
        closedAt: new Date(),
      },
    });

    res.json({ message: "Job request cancelled successfully", jobRequest: updated });
  } catch (error) {
    console.error("Cancel job request error:", error);
    res.status(500).json({ error: "Failed to cancel job request" });
  }
};

// Publish job request (move from DRAFT to OPEN)
export const publishJobRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const jobRequest = await prisma.jobRequest.findUnique({
      where: { id: parseInt(id) },
    });

    if (!jobRequest) {
      return res.status(404).json({ error: "Job request not found" });
    }

    if (jobRequest.buyerId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    if (jobRequest.status !== "DRAFT") {
      return res.status(400).json({ error: "Only draft requests can be published" });
    }

    const updated = await prisma.jobRequest.update({
      where: { id: parseInt(id) },
      data: { status: "OPEN" },
    });

    res.json({ message: "Job request published successfully", jobRequest: updated });
  } catch (error) {
    console.error("Publish job request error:", error);
    res.status(500).json({ error: "Failed to publish job request" });
  }
};

// Delete job request
export const deleteJobRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const jobRequest = await prisma.jobRequest.findUnique({
      where: { id: parseInt(id) },
    });

    if (!jobRequest) {
      return res.status(404).json({ error: "Job request not found" });
    }

    if (jobRequest.buyerId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Only allow deletion if not completed
    if (jobRequest.status === "COMPLETED") {
      return res.status(400).json({ error: "Completed requests cannot be deleted" });
    }

    // Delete related shortlists first
    await prisma.shortlist.deleteMany({
      where: { jobRequestId: parseInt(id) },
    });

    // Delete the job request
    await prisma.jobRequest.delete({
      where: { id: parseInt(id) },
    });

    // Delete associated files if any
    if (jobRequest.attachments && jobRequest.attachments.length > 0) {
      jobRequest.attachments.forEach(filePath => {
        try {
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        } catch (err) {
          console.error(`Failed to delete file: ${filePath}`, err);
        }
      });
    }

    res.json({ message: "Job request deleted successfully" });
  } catch (error) {
    console.error("Delete job request error:", error);
    res.status(500).json({ error: "Failed to delete job request" });
  }
};
