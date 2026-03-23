// @author Nishitha Thatha Anil
import React from 'react';
import TopBar from '../components/common/TopBar';
import LoadTester from '../components/load-tester';

const LoadTesterPage = () => (
  <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
    <TopBar minimal />
    <div style={{ flex: 1, overflow: 'hidden', minHeight: 0 }}>
      <LoadTester />
    </div>
  </div>
);

export default LoadTesterPage;
