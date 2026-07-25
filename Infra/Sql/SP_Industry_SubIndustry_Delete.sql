CREATE OR ALTER PROCEDURE [dbo].[SP_Industry_SubIndustry_Delete]
    @Id BIGINT,
    @Flag VARCHAR(20) = '',
    @Operated_By BIGINT = 0,
    @response VARCHAR(2000) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF ISNULL(@Id, 0) <= 0
    BEGIN
        SET @response = 'E|Invalid record selected.';
        RETURN;
    END;

    IF EXISTS
    (
        SELECT 1
        FROM dbo.Industry
        WHERE ISNULL(IsDeleted, 0) = 0
          AND Parent_Id = @Id
    )
    BEGIN
        SET @response = 'E|Please delete child sub industry records first.';
        RETURN;
    END;

    UPDATE dbo.Industry
    SET
        IsDeleted = 1,
        IsActive = 0
    WHERE Id = @Id
      AND ISNULL(IsDeleted, 0) = 0;

    IF @@ROWCOUNT = 0
    BEGIN
        SET @response = 'E|Record not found.';
        RETURN;
    END;

    SET @response = 'S|Record deleted successfully.|' + CAST(@Id AS VARCHAR(20));
END;
