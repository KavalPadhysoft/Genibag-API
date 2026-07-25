CREATE OR ALTER PROCEDURE [dbo].[Sp_Love_Combo]
    @LOV_Column NVARCHAR(50) = ''
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        ISNULL(Lov_Code, '') AS Code,
        ISNULL(Lov_Desc, '') AS Name
    FROM dbo.LOV_MASTER
    WHERE Lov_Column = @LOV_Column
      AND ISNULL(IsDeleted, 0) = 0
      AND ISNULL(IsActive, 0) = 1
    ORDER BY DisplayOrder ASC;
END
GO
