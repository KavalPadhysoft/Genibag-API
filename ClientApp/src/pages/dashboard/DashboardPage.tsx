import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  IconButton,
  Skeleton,
  Tooltip,
  Typography,
} from '@mui/material';
import { Visibility } from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '@/api/jobOpeningApi';
import { JobStatusText, ViewJobOpeningModal } from '@/pages/job-openings/JobOpeningsPage';
import type { JobOpening } from '@/types/jobOpening';

const tableHeaderStyle: React.CSSProperties = {
  textAlign: 'left',
  padding: '12px 16px',
  borderBottom: '2px solid #e0e0e0',
  fontWeight: 600,
  fontSize: '0.875rem',
  background: '#f8f9fa',
};

const tableCellStyle: React.CSSProperties = {
  padding: '12px 16px',
  fontSize: '0.875rem',
  borderBottom: '1px solid #f0f0f0',
  verticalAlign: 'top',
};

export default function DashboardPage() {
  const [selectedJob, setSelectedJob] = useState<JobOpening | null>(null);

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['dashboardOpenJobOpenings'],
    queryFn: async () => {
      const response = await dashboardApi.getDashboardData({
        page: 1,
        pageSize: 100,
        sortField: 'job_Title',
        sortOrder: 'asc',
      });
      return response;
    },
  });

  const jobs = dashboardData?.data?.data ?? [];
  const totalJobs = dashboardData?.data?.recordsFiltered ?? dashboardData?.data?.recordsTotal ?? jobs.length;

  if (isLoading) {
    return (
      <Card>
        <CardContent sx={{ p: 3 }}>
          {[1, 2, 3, 4, 5].map((item) => (
            <Skeleton key={item} variant="rounded" height={44} sx={{ mb: 1 }} />
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent sx={{ p: 0 }}>
        <Box sx={{ px: 3, py: 2, borderBottom: '1px solid #e5e7eb' }}>
          <Typography variant="h6" fontWeight={600}>
            Total Job Openings ({totalJobs})
          </Typography>
        </Box>

        {!jobs.length ? (
          <Typography variant="body2" color="text.secondary" textAlign="center" py={4}>
            No open or inprocess job openings found
          </Typography>
        ) : (
          <Box className="table-scroll-region">
            <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white' }}>
              <thead>
                <tr>
                  <th style={{ ...tableHeaderStyle, textAlign: 'center', width: 80 }}>Sr.No</th>
                  <th style={tableHeaderStyle}>Company</th>
                  <th style={tableHeaderStyle}>Job Title</th>
                  <th style={tableHeaderStyle}>Department</th>
                  <th style={tableHeaderStyle}>Vacancies</th>
                  <th style={tableHeaderStyle}>Experience</th>
                  <th style={tableHeaderStyle}>Priority</th>
                  <th style={tableHeaderStyle}>Salary Range</th>
                  <th style={tableHeaderStyle}>Key Skill</th>
                  <th style={tableHeaderStyle}>Job Location</th>
                  <th style={tableHeaderStyle}>Job Description</th>
                  <th style={tableHeaderStyle}>Closing Date</th>
                  <th style={tableHeaderStyle}>Status</th>
                  <th style={{ ...tableHeaderStyle, textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job, index) => (
                  <tr key={job.id}>
                    <td style={{ ...tableCellStyle, textAlign: 'center' }}>{index + 1}</td>
                    <td style={tableCellStyle}>{job.clientCompanyName || '-'}</td>
                    <td style={{ ...tableCellStyle, fontWeight: 500 }}>{job.job_Title || '-'}</td>
                    <td style={tableCellStyle}>{job.department || '-'}</td>
                    <td style={tableCellStyle}>{job.full_fill_no ?? 0} / {job.no_Of_Vacancies ?? 0}</td>
                    <td style={tableCellStyle}>
                      {job.experience_Min != null && job.experience_Max != null
                        ? `${job.experience_Min} - ${job.experience_Max} Years`
                        : job.experience_Min != null
                          ? `${job.experience_Min}+ Years`
                          : '-'}
                    </td>
                    <td style={tableCellStyle}>{job.proirity_Text || job.priority || '-'}</td>
                    <td style={tableCellStyle}>
                      {job.salary_Min_LPA != null && job.salary_Max_LPA != null
                        ? `${job.salary_Min_LPA} - ${job.salary_Max_LPA} LPA`
                        : '-'}
                    </td>
                    <td style={tableCellStyle}>{job.keySkill_Name || '-'}</td>
                    <td style={tableCellStyle}>{job.job_Location || '-'}</td>
                    <td style={tableCellStyle}>{job.job_Description || 'Not Available'}</td>
                    <td style={tableCellStyle}>{job.closing_Date ? job.closing_Date.split('T')[0] : 'Not Available'}</td>
                    <td style={tableCellStyle}>
                      <JobStatusText status={job.status_Text || job.status} />
                    </td>
                    <td style={{ ...tableCellStyle, textAlign: 'center' }}>
                      <Tooltip title="View job opening">
                        <IconButton
                          size="small"
                          color="primary"
                          aria-label={`View ${job.job_Title || 'job opening'}`}
                          onClick={() => setSelectedJob(job)}
                        >
                          <Visibility fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Box>
        )}
      </CardContent>
      <ViewJobOpeningModal
        open={!!selectedJob}
        job={selectedJob}
        onClose={() => setSelectedJob(null)}
      />
    </Card>
  );
}
