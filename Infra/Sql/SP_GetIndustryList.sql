CREATE OR ALTER PROCEDURE [dbo].[SP_GetIndustryList]
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        Id,
        ISNULL(Name, '') AS Name
    FROM dbo.Industry
    WHERE ISNULL(IsDeleted, 0) = 0
      AND ISNULL(IsActive, 0) = 1
      AND ISNULL(Parent_Id, 0) = 0
    ORDER BY Name ASC, Id ASC;
END;
