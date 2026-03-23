// @author Nishitha Thatha Anil
import React from 'react';
import { Link } from 'react-router-dom';
import Card from '../components/common/Card';

/**
 * About Page - Platform Information and Acknowledgements
 * Includes OCAP (Ownership, Control, Access, Possession) principles
 * and land acknowledgement as per CoGs requirements
 */
const About = () => {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">About Community of Guardians</h1>
        <p className="text-lg text-gray-600">
          Empowering individuals to make measurable impact on UN Sustainable Development Goals
        </p>
      </div>

      {/* Land Acknowledgement */}
      <Card className="mb-8 bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200">
        <div className="flex items-start gap-4">
          <div className="text-4xl">🌍</div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Land Acknowledgement</h2>
            <p className="text-gray-700 leading-relaxed">
              We wish to acknowledge this land on which the Community of Guardians is based. For
              thousands of years, it has been the traditional land of many First Nations
              communities. Today, this land is still the home to many First Nations people from
              across Turtle Island and we are grateful to have the opportunity to work on this land.
              Please take a moment to reflect on the land by which you sit.
            </p>
          </div>
        </div>
      </Card>

      {/* OCAP Principles */}
      <Card className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">First Nations Principles of OCAP®</h2>
        <p className="text-gray-700 leading-relaxed mb-4">
          Community of Guardians observes the First Nations Principles of OCAP® (Ownership, Control,
          Access, Possession), where First Nations data and information are collected, protected,
          used, and shared in supporting strong information governance on the path to First Nations
          data sovereignty.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-bold text-blue-900 mb-2">📋 Ownership</h3>
            <p className="text-sm text-gray-700">
              The community or group owns the information collectively, in the same way that an
              individual owns their personal information.
            </p>
          </div>

          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="font-bold text-green-900 mb-2">🎯 Control</h3>
            <p className="text-sm text-gray-700">
              First Nations control how information about themselves and their communities is used.
            </p>
          </div>

          <div className="bg-purple-50 p-4 rounded-lg">
            <h3 className="font-bold text-purple-900 mb-2">🔐 Access</h3>
            <p className="text-sm text-gray-700">
              First Nations have access to information and data about themselves and their
              communities regardless of where it is held.
            </p>
          </div>

          <div className="bg-orange-50 p-4 rounded-lg">
            <h3 className="font-bold text-orange-900 mb-2">💾 Possession</h3>
            <p className="text-sm text-gray-700">
              Possession is the physical control of data, distinct from ownership, which is a legal
              right.
            </p>
          </div>
        </div>

        <p className="text-sm text-gray-500 mt-4 italic">
          OCAP® is a registered trademark of the First Nations Information Governance Centre
          (FNIGC).
        </p>
      </Card>

      {/* Platform Mission */}
      <Card className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Our Mission</h2>
        <p className="text-gray-700 leading-relaxed mb-4">
          Community of Guardians is a platform that connects individuals with actionable challenges
          aligned with the United Nations' 17 Sustainable Development Goals (SDGs). Our mission is
          to empower people worldwide to make measurable, verified impact on global challenges while
          earning recognition for their contributions.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="text-center p-4">
            <div className="text-4xl mb-2">🎯</div>
            <h3 className="font-bold text-gray-900 mb-2">17 SDGs</h3>
            <p className="text-sm text-gray-600">
              Challenges aligned with all UN Sustainable Development Goals
            </p>
          </div>

          <div className="text-center p-4">
            <div className="text-4xl mb-2">✅</div>
            <h3 className="font-bold text-gray-900 mb-2">Verified Impact</h3>
            <p className="text-sm text-gray-600">
              Expert-validated challenges with measurable outcomes
            </p>
          </div>

          <div className="text-center p-4">
            <div className="text-4xl mb-2">🌍</div>
            <h3 className="font-bold text-gray-900 mb-2">Global Community</h3>
            <p className="text-sm text-gray-600">Connect with changemakers around the world</p>
          </div>
        </div>
      </Card>

      {/* How It Works */}
      <Card className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">How It Works</h2>
        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="bg-blue-100 text-blue-900 font-bold rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0">
              1
            </div>
            <div>
              <h3 className="font-bold text-gray-900 mb-1">Explore Challenges</h3>
              <p className="text-gray-700">
                Browse challenges across all 17 SDGs, filtered by difficulty, topic, or location
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="bg-green-100 text-green-900 font-bold rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0">
              2
            </div>
            <div>
              <h3 className="font-bold text-gray-900 mb-1">Take Action</h3>
              <p className="text-gray-700">
                Complete challenges with step-by-step guidance from verified experts
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="bg-purple-100 text-purple-900 font-bold rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0">
              3
            </div>
            <div>
              <h3 className="font-bold text-gray-900 mb-1">Track Impact</h3>
              <p className="text-gray-700">
                Log your actions and see your measurable contribution to global goals
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="bg-orange-100 text-orange-900 font-bold rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0">
              4
            </div>
            <div>
              <h3 className="font-bold text-gray-900 mb-1">Earn Recognition</h3>
              <p className="text-gray-700">
                Gain points and recognition for your verified sustainable actions
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Point System */}
      <Card className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Point System</h2>
        <p className="text-gray-700 mb-4">
          Challenges are awarded points based on their difficulty level, reflecting the time and
          resources required:
        </p>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <span className="font-bold text-gray-900">Very Easy</span>
              <span className="text-sm text-gray-600 ml-2">(less than 1 hour or $5)</span>
            </div>
            <span className="font-bold text-blue-600">100 points</span>
          </div>

          <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
            <div>
              <span className="font-bold text-gray-900">Easy</span>
              <span className="text-sm text-gray-600 ml-2">(1-4 hours or $5-$20)</span>
            </div>
            <span className="font-bold text-green-600">300 points</span>
          </div>

          <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
            <div>
              <span className="font-bold text-gray-900">Moderate</span>
              <span className="text-sm text-gray-600 ml-2">(4-8 hours or $20-$50)</span>
            </div>
            <span className="font-bold text-yellow-600">600 points</span>
          </div>

          <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
            <div>
              <span className="font-bold text-gray-900">Difficult</span>
              <span className="text-sm text-gray-600 ml-2">(8-16 hours or $50-$100)</span>
            </div>
            <span className="font-bold text-orange-600">1000 points</span>
          </div>

          <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
            <div>
              <span className="font-bold text-gray-900">Very Difficult</span>
              <span className="text-sm text-gray-600 ml-2">(more than 16 hours or $100)</span>
            </div>
            <span className="font-bold text-red-600">1600 points</span>
          </div>
        </div>

        <p className="text-sm text-gray-600 mt-4">
          Repeatable challenges may award additional points for each completion, encouraging
          sustained impact.
        </p>
      </Card>

      {/* Contact/Support */}
      <Card>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Get Involved</h2>
        <p className="text-gray-700 mb-4">
          Join our growing community of changemakers committed to achieving the UN Sustainable
          Development Goals. Together, we can make a measurable difference.
        </p>
        <div className="flex gap-4">
          <Link to="/challenges" className="btn btn-primary">
            Explore Challenges
          </Link>
          <Link to="/dashboard" className="btn btn-secondary">
            View Dashboard
          </Link>
        </div>
      </Card>
    </div>
  );
};

export default About;
