using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HR.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class RemoveContractAlertJobLog : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_contract_alert_alert_job_log_alert_job_log_id",
                table: "contract_alert");

            migrationBuilder.DropTable(
                name: "alert_job_log");

            migrationBuilder.DropIndex(
                name: "IX_contract_alert_alert_job_log_id",
                table: "contract_alert");

            migrationBuilder.DropColumn(
                name: "alert_job_log_id",
                table: "contract_alert");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "alert_job_log_id",
                table: "contract_alert",
                type: "uuid",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "alert_job_log",
                columns: table => new
                {
                    log_id = table.Column<Guid>(type: "uuid", nullable: false, defaultValueSql: "gen_random_uuid()"),
                    alerts_created = table.Column<int>(type: "integer", nullable: false),
                    contracts_checked = table.Column<int>(type: "integer", nullable: false),
                    error_message = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    finished_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    result = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    run_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_alert_job_log", x => x.log_id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_contract_alert_alert_job_log_id",
                table: "contract_alert",
                column: "alert_job_log_id");

            migrationBuilder.CreateIndex(
                name: "IX_alert_job_log_run_at",
                table: "alert_job_log",
                column: "run_at");

            migrationBuilder.AddForeignKey(
                name: "FK_contract_alert_alert_job_log_alert_job_log_id",
                table: "contract_alert",
                column: "alert_job_log_id",
                principalTable: "alert_job_log",
                principalColumn: "log_id",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
