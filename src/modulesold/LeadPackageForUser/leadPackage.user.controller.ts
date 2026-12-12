
import { Request, Response } from "express";
import mongoose from "mongoose";
import PackageUser from "./leadpackage.user.model";


// CREATE PACKAGE
export const createPackage = async (req: Request, res: Response) => {
  try {
    const { title, fields, price, active, bydefault, des } = req.body;

    if (!title || fields === undefined || price === undefined) {
      return res.status(400).json({
        success: false,
        message: "Title, fields and price are required",
      });
    }

    // Validate fields
    if (fields !== -1 && fields < 1) {
      return res.status(400).json({
        success: false,
        message: "Fields must be -1 (unlimited) or at least 1",
      });
    }

    if (price < 0) {
      return res.status(400).json({
        success: false,
        message: "Price cannot be negative",
      });
    }

    // Check duplicate title
    const existing = await PackageUser.findOne({
      title: title.trim(),
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Package with this title already exists",
      });
    }

    const isDefault = bydefault === true;

    // Validate new document before changing existing default
    const packageData = new PackageUser({
      title,
      fields,
      price,
      active: active ?? true,
      bydefault: isDefault,
      des: des || [],
    });

    await packageData.validate();

    if (isDefault) {
      await PackageUser.updateMany(
        { bydefault: true },
        { $set: { bydefault: false } }
      );
    }

    await packageData.save();

    return res.status(201).json({
      success: true,
      message: "Package created successfully",
      data: packageData,
    });

  } catch (error: any) {
    console.error("Create package error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Package title already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};



export const getAllPackages = async (req: Request, res: Response) => {
  try {
    const packages = await PackageUser.find()
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: packages.length,
      data: packages,
    });

  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


export const getPackageById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid package ID",
      });
    }

    const packageData = await PackageUser.findById(id);

    if (!packageData) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: packageData,
    });

  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};



export const updatePackage = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, fields, price, active, bydefault, des } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid package ID",
      });
    }

    const packageData = await PackageUser.findById(id);

    if (!packageData) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    // Validate fields
    if (fields !== undefined && fields !== -1 && fields < 1) {
      return res.status(400).json({
        success: false,
        message: "Fields must be -1 (unlimited) or at least 1",
      });
    }

    if (price !== undefined && price < 0) {
      return res.status(400).json({
        success: false,
        message: "Price cannot be negative",
      });
    }

    // Check duplicate title
    if (title !== undefined) {
      const existing = await PackageUser.findOne({
        title: title.trim(),
        _id: { $ne: id },
      });

      if (existing) {
        return res.status(409).json({
          success: false,
          message: "Package title already exists",
        });
      }

      packageData.title = title;
    }

    if (fields !== undefined) packageData.fields = fields;
    if (price !== undefined) packageData.price = price;
    if (active !== undefined) packageData.active = active;
    if (des !== undefined) packageData.des = des;

    // Set as default package
    if (bydefault === true) {
      packageData.bydefault = true;

      await packageData.validate();

      await PackageUser.updateMany(
        { _id: { $ne: id }, bydefault: true },
        { $set: { bydefault: false } }
      );

    } else if (bydefault === false) {
      packageData.bydefault = false;
    }

    await packageData.save();

    return res.status(200).json({
      success: true,
      message: "Package updated successfully",
      data: packageData,
    });

  } catch (error: any) {
    console.error("Update package error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Package title already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};



export const deletePackage = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid package ID",
      });
    }

    const packageData = await PackageUser.findByIdAndDelete(id);

    if (!packageData) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Package deleted successfully",
    });

  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
