CREATE OR ALTER PROCEDURE dbo.SP_GetCityList
    @CountryId BIGINT,
    @StateId BIGINT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        Id,
        Name
    FROM dbo.CityMaster
    WHERE Country_Id = @CountryId
      AND State_Id = @StateId
      AND ISNULL(IsDeleted, 0) = 0
      AND ISNULL(IsActive, 1) = 1
    ORDER BY Name;
END;
