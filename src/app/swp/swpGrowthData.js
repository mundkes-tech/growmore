export const swpGrowthData = (lumpsum, withdrawal, years, rate) => {
  const months = years * 12;
  const monthlyRate = rate / 12 / 100;
  let balance = lumpsum;
  let totalWithdrawn = 0;
  const data = [];
  for (let m = 1; m <= months; m++) {
    balance = balance * (1 + monthlyRate);
    if (balance >= withdrawal) {
      balance -= withdrawal;
      totalWithdrawn += withdrawal;
    } else {
      totalWithdrawn += balance;
      balance = 0;
    }
    if (m % 12 === 0 || m === months || balance === 0) {
      data.push({
        year: (m / 12).toFixed(0),
        Balance: balance,
        Withdrawn: totalWithdrawn
      });
    }
    if (balance === 0) break;
  }
  return data;
};
