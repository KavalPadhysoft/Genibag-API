IF COL_LENGTH('dbo.JobOpenings', 'Full_fill_no') IS NULL
BEGIN
    ALTER TABLE dbo.JobOpenings ADD Full_fill_no INT NULL;
END;

IF COL_LENGTH('dbo.JobOpenings', 'Job_Description_File') IS NULL
BEGIN
    ALTER TABLE dbo.JobOpenings ADD Job_Description_File VARBINARY(MAX) NULL;
END;

IF COL_LENGTH('dbo.JobOpenings', 'Job_Description_Content_Type') IS NULL
BEGIN
    ALTER TABLE dbo.JobOpenings ADD Job_Description_Content_Type VARCHAR(MAX) NULL;
END;

IF COL_LENGTH('dbo.JobOpenings', 'Job_Description_File_Name') IS NULL
BEGIN
    ALTER TABLE dbo.JobOpenings ADD Job_Description_File_Name VARCHAR(MAX) NULL;
END;
