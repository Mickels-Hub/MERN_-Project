import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { matchesCategory, getCategoryLabel } from '../Utils/propertyCategoryMatcher.js';

export default function CategoryView() {
  const { categoryName } = useParams();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  const displayTitle = getCategoryLabel(categoryName);

  useEffect(() => {
    const fetchFilteredListings = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/listing/get?limit=200');
        const data = await res.json();
        const allListings = Array.isArray(data) ? data : data.listings || [];

        const filtered = allListings.filter((item) =>
          matchesCategory(item, categoryName)
        );

        setListings(filtered);
      } catch (err) {
        console.error('Error loading category listings:', err);
        setListings([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFilteredListings();
  }, [categoryName]);

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-6">
        <Link
          to="/property-types"
          className="text-sm font-semibold text-[#13865D] hover:underline"
        >
          ← Back to Property Types
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#102A43] mt-2">
          {displayTitle}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {loading
            ? 'Loading...'
            : `${listings.length} ${listings.length === 1 ? 'Property' : 'Properties'} found`}
        </p>
      </div>

      {!loading && listings.length === 0 ? (
        <div className="rounded-2xl bg-white p-10 text-center border border-slate-200">
          <p className="text-base font-semibold text-[#102A43]">
            No properties listed under "{displayTitle}" yet.
          </p>
          <p className="text-sm text-slate-500 mt-1">
            Only listings matching this property type in their description or details appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((listing) => (
            <Link
              key={listing._id}
              to={`/listing/${listing._id}`}
              className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition"
            >
              <img
                src={listing.imageUrls?.[0] || listing.images?.[0] || '/placeholder.jpg'}
                alt={listing.title || listing.name || displayTitle}
                className="h-48 w-full object-cover"
              />
              <div className="p-4">
                <span className="text-xs font-bold uppercase tracking-wide text-[#13865D]">
                  {displayTitle}
                </span>
                <h2 className="text-lg font-bold text-[#102A43] mt-1 truncate">
                  {listing.title || listing.name}
                </h2>
                <p className="text-sm text-slate-500 truncate mt-0.5">
                  {listing.address || listing.location}
                </p>
                {listing.description && (
                  <p className="text-xs text-slate-600 line-clamp-2 mt-2">
                    {listing.description}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}