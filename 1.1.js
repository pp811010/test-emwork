function getUrgentPatient(queue, currentTime) {
    const processedQueue = queue.map(patient => {
        let effectivePriority = patient.priority; 
        if (patient.priority === 'N' && (currentTime - patient.arrivalTime) >= 60) {
            effectivePriority = 'E'; 
        }
        return { ...patient, effectivePriority };
    });

    processedQueue.sort((a, b) => {
        if (a.effectivePriority !== b.effectivePriority) {
            return a.effectivePriority === 'E' ? -1 : 1;
        }
        return b.severity - a.severity;
    });
    return processedQueue[0];
}

//O(N) (Linear Time): การใช้ .map() เพื่อเช็คคิวทุกคน 1 รอบ เป็นการทำงานแบบเส้นตรง 
//O(N log N) (Log-linear Time): การใช้ .sort() เป็นขั้นตอนที่หนักที่สุด ซึ่งเป็นมาตรฐานของอัลกอริทึมการเรียงลำดับที่มีประสิทธิภาพดีที่สุดในปัจจุบัน
// 10,000 * log2(10,000) = 133,000 ครั้ง 