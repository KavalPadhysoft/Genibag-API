CREATE OR ALTER PROCEDURE dbo.SP_JobOpenings_File_Get
    @Id BIGINT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        Id,
        Job_Description_File,
        Job_Description_Content_Type,
        Job_Description_File_Name
    FROM dbo.JobOpenings
    WHERE Id = @Id
      AND ISNULL(IsDeleted, 0) = 0
      AND Job_Description_File IS NOT NULL;
END;
