"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RemoveUserPhotoUrl1740000000003 = void 0;
class RemoveUserPhotoUrl1740000000003 {
    name = 'RemoveUserPhotoUrl1740000000003';
    async up(queryRunner) {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN IF EXISTS "photoUrl"`);
    }
    async down(queryRunner) {
        await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "photoUrl" character varying`);
    }
}
exports.RemoveUserPhotoUrl1740000000003 = RemoveUserPhotoUrl1740000000003;
//# sourceMappingURL=1740000000003-RemoveUserPhotoUrl.js.map