export const goalGrowthData = (goal, years, rate) => {
  const months = years * 12;
  const monthlyRate = rate / 12 / 100;
  const sip = goal / (((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate));
  const lumpsum = goal / Math.pow(1 + rate / 100, years);
  let sipValue = 0;
  let lumpValue = lumpsum;
  const data = [];
  for (let m = 1; m <= months; m++) {
    sipValue = sipValue * (1 + monthlyRate) + sip;
    lumpValue = lumpValue * (1 + monthlyRate);
    if (m % 12 === 0 || m === months) {
      data.push({
        year: (m / 12).toFixed(0),
        SIP: sipValue,
        Lumpsum: lumpValue
      });
    }
  }
  return data;
};
