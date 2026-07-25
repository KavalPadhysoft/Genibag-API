CREATE OR ALTER PROCEDURE [dbo].[SP_ClientCompanies_Delete]
    @Id BIGINT,
    @Operated_By BIGINT = 0,
    @response VARCHAR(2000) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    IF ISNULL(@Id, 0) <= 0
    BEGIN
        SET @response = 'E|Invalid client company selected.';
        RETURN;
    END;

    IF EXISTS
    (
        SELECT 1
        FROM dbo.JobOpenings
        WHERE ISNULL(IsDeleted, 0) = 0
          AND ClientCompany_Id = @Id
    )
    BEGIN
        SET @response = 'E|Client company is used in job openings and cannot be deleted.';
        RETURN;
    END;

    UPDATE dbo.ClientCompanies
    SET
        IsDeleted = 1,
        IsActive = 0
    WHERE Id = @Id
      AND ISNULL(IsDeleted, 0) = 0;

    IF @@ROWCOUNT = 0
    BEGIN
        SET @response = 'E|Client company not found.';
        RETURN;
    END;

    SET @response = 'S|Client company deleted successfully.|' + CAST(@Id AS VARCHAR(20));
END;
