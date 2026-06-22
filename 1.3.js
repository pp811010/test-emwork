async function claimInsurance(patientId, treatmentCost) {
  const connection = await db.getConnection(); 

  try {
    await connection.beginTransaction();
    const [rows] = await connection.query(
      'SELECT `limit` FROM patients WHERE id = ? FOR UPDATE', 
      [patientId]
    );

    if (rows.length === 0) {
      await connection.rollback();
      return false;
    }

    const p = rows[0];

    if (p.limit >= treatmentCost) {
      const newLimit = p.limit - treatmentCost;

      await connection.query(
        'UPDATE patients SET `limit` = ? WHERE id = ?', 
        [newLimit, patientId]
      );


      await connection.commit();
      return true;
    } else {

      await connection.rollback();
      return false;
    }

  } catch (error) {
    await connection.rollback();
    console.error("Transaction Error:", error);
    return false;
  } finally {
    connection.release();
  }
}

// ปัญหา SQL Injection ของโค้ตเก่าคือ ถ้ามีคำใส่ 1 OR 1=1 เขาจะอ่านข้อมูลใน database ได้เลย เเต่ id = ? มันจะ ครอบ '' ให้ มันก้จะไม่ถูก Injection
// ปัญหา Race Condition เเบบเก่า คือ มันไม่มี log process ทำให้ ถ้่าหลาย หลาย Process มันก้จะเข้าถึงข้อมูลพร้อมกันทำให้ ผิดพลอด