CREATE OR ALTER PROCEDURE dbo.SP_GetCountryList
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        Id,
        Name
    FROM dbo.CountryMaster
    WHERE ISNULL(IsDeleted, 0) = 0
      AND ISNULL(IsActive, 1) = 1
    ORDER BY Name;
END;
