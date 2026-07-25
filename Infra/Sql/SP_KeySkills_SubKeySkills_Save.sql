CREATE OR ALTER PROCEDURE [dbo].[SP_KeySkills_SubKeySkills_Save]
    @Id BIGINT = 0,
    @Parent_Id BIGINT = 0,
    @Skill NVARCHAR(200) = N'',
    @IsActive BIT = 1,
    @Operated_By BIGINT = 0,
    @Action VARCHAR(20) = 'INSERT',
    @response VARCHAR(2000) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    SET @Skill = LTRIM(RTRIM(ISNULL(@Skill, N'')));
    SET @Parent_Id = ISNULL(@Parent_Id, 0);

    IF @Skill = N''
    BEGIN
        SET @response = 'E|Skill is required.';
        RETURN;
    END;

    IF EXISTS
    (
        SELECT 1
        FROM dbo.KeySkills
        WHERE ISNULL(IsDeleted, 0) = 0
          AND ISNULL(Parent_Id, 0) = @Parent_Id
          AND UPPER(LTRIM(RTRIM(ISNULL(Skill, N'')))) = UPPER(@Skill)
          AND Id <> ISNULL(@Id, 0)
    )
    BEGIN
        SET @response = 'E|This record already exists.';
        RETURN;
    END;

    IF ISNULL(@Id, 0) = 0 OR UPPER(ISNULL(@Action, '')) = 'INSERT'
    BEGIN
        INSERT INTO dbo.KeySkills
        (
            Parent_Id,
            Skill,
            IsActive,
            IsDeleted
        )
        VALUES
        (
            @Parent_Id,
            @Skill,
            ISNULL(@IsActive, 1),
            0
        );

        SET @Id = SCOPE_IDENTITY();
        SET @response = 'S|Record created successfully.|' + CAST(@Id AS VARCHAR(20));
        RETURN;
    END;

    UPDATE dbo.KeySkills
    SET
        Skill = @Skill,
        IsActive = ISNULL(@IsActive, 1)
    WHERE Id = @Id
      AND ISNULL(IsDeleted, 0) = 0;

    IF @@ROWCOUNT = 0
    BEGIN
        SET @response = 'E|Record not found.';
        RETURN;
    END;

    SET @response = 'S|Record updated successfully.|' + CAST(@Id AS VARCHAR(20));
END;
