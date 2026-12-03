const adminService = require("../services/adminService");
const { buildSubmissionsCsv } = require("../utils/csvHelper");

class AdminController {
  async getWorkers(req, res, next) {
    try {
      const workers = await adminService.getWorkers();
      res.status(200).json({ workers });
    } catch (error) {
      next(error);
    }
  }

  async getSummary(req, res, next) {
    try {
      const summary = await adminService.getAdminSummary();
      res.status(200).json(summary);
    } catch (error) {
      next(error);
    }
  }

  async getSubmissions(req, res, next) {
    try {
      const { site_id, worker_id, date } = req.query;
      const submissions = await adminService.getAdminSubmissions({
        site_id,
        worker_id,
        date,
      });
      res.status(200).json({ submissions });
    } catch (error) {
      next(error);
    }
  }

  async exportSubmissions(req, res, next) {
    try {
      const { site_id, worker_id, date, status } = req.query;
      let submissions = await adminService.getAdminSubmissions({
        site_id,
        worker_id,
        date,
      });

      if (status === "safe") {
        submissions = submissions.filter((s) => s.all_safe);
      } else if (status === "hazards") {
        submissions = submissions.filter((s) => !s.all_safe);
      }

      const csv = buildSubmissionsCsv(submissions);
      const today = new Date().toISOString().slice(0, 10);

      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="safety-submissions-${today}.csv"`,
      );
      res.status(200).send(csv);
    } catch (error) {
      next(error);
    }
  }

  async getSubmissionById(req, res, next) {
    try {
      const submission = await adminService.getAdminSubmissionById(
        req.params.id,
      );
      res.status(200).json(submission);
    } catch (error) {
      next(error);
    }
  }

  async getMissingWorkers(req, res, next) {
    try {
      const { site_id } = req.query;
      const result = await adminService.getMissingWorkers(site_id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AdminController();
