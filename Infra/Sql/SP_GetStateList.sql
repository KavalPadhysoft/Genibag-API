CREATE OR ALTER PROCEDURE dbo.SP_GetStateList
    @CountryId BIGINT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        Id,
        Name
    FROM dbo.StateMaster
    WHERE Country_Id = @CountryId
      AND ISNULL(IsDeleted, 0) = 0
      AND ISNULL(IsActive, 1) = 1
    ORDER BY Name;
END;
