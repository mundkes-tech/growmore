export const sipGrowthData = (sip, years, rate) => {
  const monthlyRate = rate / 12 / 100;
  const months = years * 12;
  let invested = 0;
  let value = 0;
  const data = [];
  for (let m = 1; m <= months; m++) {
    invested += sip;
    value = value * (1 + monthlyRate) + sip;
    if (m % 12 === 0 || m === months) {
      let percentReturn = invested > 0 ? ((value - invested) / invested) * 100 : 0;
      if (percentReturn > 100) percentReturn = 100;
      data.push({
        year: (m / 12).toFixed(0),
        Invested: invested,
        Value: value,
        Return: percentReturn
      });
    }
  }
  return data;
};
