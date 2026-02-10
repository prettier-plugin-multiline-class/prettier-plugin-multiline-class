import React from 'react';

function MyComponent() {
    const dynamicClasses = 'foo bar baz';

    return (
        <div>
            {/* Should expand: className exceeds printWidth */}
            <div
                className="
                    absolute
                    rounded-full
                    border-2
                    border-blue-500
                    bg-white
                    shadow
                    cursor-grab
                    active:cursor-grabbing
                    hover:bg-gray-50
                    focus:outline-none
                "
                style={{ position: 'absolute' }}
            ></div>

            {/* Should NOT expand: within printWidth */}
            <div className="flex items-center gap-2"></div>

            {/* Should NOT expand: expression binding */}
            <div className={dynamicClasses}></div>

            {/* Should expand: string literal only */}
            <button
                className="
                    px-4
                    py-2
                    bg-blue-500
                    text-white
                    rounded
                    hover:bg-blue-600
                    active:bg-blue-700
                    focus:ring-2
                    focus:ring-blue-300
                "
            ></button>
        </div>
    );
}

export default MyComponent;
